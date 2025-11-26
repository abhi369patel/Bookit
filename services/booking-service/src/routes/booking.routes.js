import express from "express";
import { createBooking, confirmBooking, confirmBookingTest, getUserBookings } from "../controllers/booking.controller.js";
const router = express.Router();

router.post("/create", createBooking);
router.post("/confirm", confirmBooking);          // used when payment gateway not simulated
router.post("/confirm-test", confirmBookingTest); // quick local testing
router.get("/user/:userId", getUserBookings);     // get all bookings for a user

export default router;
