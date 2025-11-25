import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  flightId: { type: String, required: true }, // storing as string (flight._id.toString())
  userId: { type: String, required: true },

  seatsRequested: { type: Number, required: true },
  amount: { type: Number, required: true },

  status: { type: String, enum: ["PENDING", "CONFIRMED", "CANCELLED"], default: "PENDING" },

  paymentRef: { type: String, default: null },

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export default mongoose.model("Booking", bookingSchema);
