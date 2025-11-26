import Booking from "../models/Booking.js";
import axios from "axios";
import { redis } from "../config/redis.js";
import { createReservation, getReservation, removeReservation, getReservedCountForFlight } from "../utils/reservationHelper.js";
import { v4 as uuidv4 } from "uuid";
import { sendEvent } from "../kafka/producer.js";

const RESERV_TTL = Number(process.env.RESERVATION_TTL_SECONDS || 600);

const PRICING_URL = process.env.PRICING_SERVICE_URL; // e.g. http://localhost:3002

//  * POST /api/bookings/create
//  * body: { flightId, userId, seatsRequested }
//  * Returns bookingId and amount to pay

export const createBooking = async (req, res) => {
  try {
    const { flightId, userId, seatsRequested } = req.body;
    if (!flightId || !userId || !seatsRequested) {
      return res.status(400).json({ message: "Missing fields" });
    }

    //Fetch price & availability from Pricing Service
    const priceResp = await axios.get(`${PRICING_URL}/api/pricing/get/${flightId}`);
    const priceDoc = priceResp.data; // expects { basePrice, currentPrice, seatsTotal, seatsBooked }

    if (!priceDoc || priceDoc.seatsTotal == null) {
      return res.status(400).json({ message: "Flight price/availability not found" });
    }

    const seatsTotal = Number(priceDoc.seatsTotal);
    const seatsBooked = Number(priceDoc.seatsBooked || 0);

    //compute currently reserved (pending) seats from reservation keys
    const reserved = await getReservedCountForFlight(flightId);

    const available = seatsTotal - seatsBooked - reserved;

    if (seatsRequested > available) {
      return res.status(400).json({ message: "Not enough seats available" });
    }

    //compute amount (use currentPrice * seatsRequested)
    const amount = Number(priceDoc.currentPrice) * Number(seatsRequested);

    //create booking (PENDING)
    const booking = await Booking.create({
      flightId: String(flightId),
      userId: String(userId),
      seatsRequested,
      amount,
      status: "PENDING"
    });

    //create reservation key in Redis with TTL (so reserved seats counted)
    await createReservation(booking._id.toString(), flightId, seatsRequested, RESERV_TTL);

    console.log(`[Booking] Created PENDING booking ${booking._id} for flight ${flightId}, seats=${seatsRequested}, amount=${amount}. Reservation TTL=${RESERV_TTL}s`);

    //return bookingId and amount to client (no internal status exposed)
    return res.json({ bookingId: booking._id, amount, message: "Proceed to payment" });

  } catch (err) {
    console.error("Create Booking Error:", err.message || err);
    return res.status(500).json({ message: "Booking creation failed" });
  }
};


//  * POST /api/bookings/confirm
//  * body: { bookingId, paymentRef }
//  * This is called after payment success.

export const confirmBooking = async (req, res) => {
  const session = await Booking.startSession();
  try {
    const { bookingId, paymentRef } = req.body;
    if (!bookingId || !paymentRef) return res.status(400).json({ message: "Missing fields" });

    //reservation exists
    const reservation = await getReservation(bookingId);
    if (!reservation) {
      return res.status(400).json({ message: "Reservation expired or not found" });
    }

    //find booking and ensure PENDING
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (booking.status !== "PENDING") return res.status(400).json({ message: "Booking not pending" });

    //Finalize: set CONFIRMED inside a transaction (ensures booking doc update is atomic)
    await session.withTransaction(async () => {
      booking.status = "CONFIRMED";
      booking.paymentRef = paymentRef;
      booking.updatedAt = new Date();
      await booking.save({ session });

      //We DO NOT update Pricing DB here. Pricing service will update seatsBooked when it receives the seat_booked event.
      //hat avoids distributed transactions across services.
    });

    //Emit seat_booked event so pricing service will update seatsBooked & recalc price
    try {
      await sendEvent("booking-events", {
        type: "seat_booked",
        flightId: reservation.flightId,
        seatsBooked: reservation.seats,
        bookingId
      });
    } catch (kafkaErr) {
      console.warn("Kafka event failed, updating pricing manually:", kafkaErr.message);

      // Manual fallback: Update pricing service directly via HTTP
      try {
        await axios.post(`${PRICING_URL}/api/pricing/update-seats`, {
          flightId: reservation.flightId,
          seatsBooked: reservation.seats
        });
      } catch (pricingErr) {
        console.error("Manual pricing update also failed:", pricingErr.message);
      }
    }

    //Remove reservation key
    await removeReservation(bookingId);

    //Respond final confirmation to user (no internal status exposure)
    return res.json({ confirmed: true, bookingId, message: "Booking confirmed" });

  } catch (err) {
    console.error("Confirm Booking Error:", err);
    return res.status(500).json({ message: "Booking confirmation failed" });
  } finally {
    session.endSession();
  }
};

//  * Test helper: confirm booking without real payment (for testing)
//  * POST /api/bookings/confirm-test
//  * body: { bookingId }
export const confirmBookingTest = async (req, res) => {
  const { bookingId } = req.body;
  if (!bookingId) return res.status(400).json({ message: "Missing bookingId" });

  req.body.paymentRef = `TEST-${Date.now()}`;
  return confirmBooking(req, res);
};

//  * GET /api/bookings/user/:userId
//  * Fetch all bookings for a specific user
export const getUserBookings = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({ message: "Missing userId" });
    }

    // Find all bookings for this user, sorted by creation date (newest first)
    const bookings = await Booking.find({ userId: String(userId) })
      .sort({ createdAt: -1 });

    return res.json({ bookings });

  } catch (err) {
    console.error("Get User Bookings Error:", err.message || err);
    return res.status(500).json({ message: "Failed to fetch bookings" });
  }
};
