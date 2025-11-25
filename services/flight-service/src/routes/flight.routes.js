import { Router } from "express";
import Flight from "../models/Flight.js";
import { sendEvent } from "../kafka/producer.js";

const router = Router();

// ----------------------------
// CREATE FLIGHT
// ----------------------------
router.post("/create", async (req, res) => {
  try {
    const flight = await Flight.create(req.body);

    // Kafka event
    await sendEvent("flight-events", {
      type: "flight_created",
      flightId: flight._id,
      flightNumber: flight.flightNumber
    });

    res.json({ message: "Flight created", flight });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});

// ----------------------------
// GET ALL FLIGHTS
// ----------------------------
router.get("/", async (req, res) => {
  const flights = await Flight.find();
  res.json(flights);
});

// ----------------------------
// UPDATE FLIGHT
// ----------------------------
router.put("/:id", async (req, res) => {
  try {
    const flight = await Flight.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(flight);
  } catch (err) {
    res.status(500).json({ message: "Error updating flight" });
  }
});

// ----------------------------
// DELETE FLIGHT
// ----------------------------
router.delete("/:id", async (req, res) => {
  try {
    await Flight.findByIdAndDelete(req.params.id);
    res.json({ message: "Flight deleted" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting flight" });
  }
});

export default router;
