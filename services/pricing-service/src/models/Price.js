import mongoose from "mongoose";

const priceSchema = new mongoose.Schema({
  flightId: { type: String, required: true, unique: true },
  basePrice: { type: Number, required: true },
  currentPrice: { type: Number, required: true },

  seatsTotal: { type: Number, required: true },
  seatsBooked: { type: Number, default: 0 },

  lastUpdated: { type: Date, default: Date.now }
});

export default mongoose.model("Price", priceSchema);
