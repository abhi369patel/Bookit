import { Router } from "express";
import Price from "../models/Price.js";
import { getCache, setCache } from "../config/redis.js";
import { calculateDynamicPrice } from "../logic/priceCalculator.js";

const router = Router();

// GET PRICE
router.get("/get/:flightId", async (req, res) => {
  const { flightId } = req.params;

  const cached = await getCache(`price:${flightId}`);
  if (cached) return res.json(cached);

  const doc = await Price.findOne({ flightId });
  if (!doc) return res.status(404).json({ message: "Not found" });

  await setCache(`price:${flightId}`, doc);
  res.json(doc);
});

// MANUAL ADMIN PRICE UPDATE
router.put("/update/:flightId", async (req, res) => {
  const { flightId } = req.params;

  const doc = await Price.findOne({ flightId });
  if (!doc) return res.status(404).json({ message: "Not found" });

  doc.currentPrice = calculateDynamicPrice(doc);
  await doc.save();

  await setCache(`price:${flightId}`, doc);
  res.json(doc);
});

// MANUAL SEATS UPDATE (Fallback when Kafka is not running)
router.post("/update-seats", async (req, res) => {
  try {
    const { flightId, seatsBooked } = req.body;

    if (!flightId || !seatsBooked) {
      return res.status(400).json({ message: "Missing flightId or seatsBooked" });
    }

    const doc = await Price.findOne({ flightId });
    if (!doc) return res.status(404).json({ message: "Price not found" });

    // Increment seatsBooked
    doc.seatsBooked += seatsBooked;

    // Recalculate dynamic price
    doc.currentPrice = calculateDynamicPrice(doc);
    await doc.save();

    // Update cache
    await setCache(`price:${flightId}`, doc);

    console.log(`[Pricing] Manual update: Flight ${flightId}, added ${seatsBooked} seats, new total: ${doc.seatsBooked}`);

    res.json({
      message: "Seats updated successfully",
      seatsBooked: doc.seatsBooked,
      currentPrice: doc.currentPrice
    });

  } catch (err) {
    console.error("Update seats error:", err);
    res.status(500).json({ message: "Failed to update seats" });
  }
});

export default router;
