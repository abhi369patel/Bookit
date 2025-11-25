import mongoose from "mongoose";

const flightSchema = new mongoose.Schema({
  flightNumber: { type: String, required: true, unique: true },
  
  source: { type: String, required: true },
  destination: { type: String, required: true },

  departureTime: { type: Date, required: true },
  arrivalTime: { type: Date, required: true },

  basePrice: { type: Number, required: true },

  seatConfig: {
    economy: { type: Number, required: true },
    business: { type: Number, required: true },
    first: { type: Number, required: true }
  },

  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Flight", flightSchema);
