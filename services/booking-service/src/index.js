import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import { connectDB } from "./config/db.js";
import { redis } from "./config/redis.js";
import bookingRoutes from "./routes/booking.routes.js";

import { startSweeper } from "./utils/sweeper.js";

dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());

connectDB();

// Start background sweeper
const TTL_SECONDS = Number(process.env.RESERVATION_TTL_SECONDS || 600);
startSweeper(TTL_SECONDS);

app.get("/health", (req,res)=> res.json({ service: process.env.SERVICE_NAME || "booking-service", status: "OK" }));

app.use("/api/bookings", bookingRoutes);

const PORT = process.env.PORT || 3004;
app.listen(PORT, () => {
  console.log(`Booking Service running on port ${PORT}`);
});
