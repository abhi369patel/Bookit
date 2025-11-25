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

export default router;
