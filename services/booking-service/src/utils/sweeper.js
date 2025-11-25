// Every 1 minute: Check all bookings with:
// status = "PENDING"
// createdAt older than TTL

// For each booking:
// Check if its Redis reservation key still exists
// If the key DOES NOT exist → reservation expired
// Mark booking as CANCELLED
// Log cancellation with reason



import Booking from "../models/Booking.js";
import { getReservation } from "./reservationHelper.js";
import { sendEvent } from "../kafka/producer.js";


export const startSweeper = (ttlSeconds) => {
  const intervalMs = 60 * 1000;

  console.log(`[Sweeper] Starting sweeper... interval = ${intervalMs / 1000}s`);

  setInterval(async () => {
    try {
      const cutoff = new Date(Date.now() - ttlSeconds * 1000);

      const pending = await Booking.find({
        status: "PENDING",
        createdAt: { $lt: cutoff }
      });

      if (pending.length === 0) return;

      console.log(`[Sweeper] Checking ${pending.length} stale PENDING bookings...`);

      for (const booking of pending) {
        const bookingId = booking._id.toString();

        const reservationExists = await getReservation(bookingId);

        if (!reservationExists) {
          // Reservation expired → cancel
          booking.status = "CANCELLED";
          booking.updatedAt = new Date();
          await booking.save();

          await sendEvent("reservation-events", {
            type: "reservation_expired",
            bookingId: bookingId
          });


          console.log(`[Sweeper] Auto-CANCELLED booking ${bookingId} (reservation expired)`);
        }
      }

    } catch (err) {
      console.log("[Sweeper Error]", err);
    }
  }, 60 * 1000);
};
