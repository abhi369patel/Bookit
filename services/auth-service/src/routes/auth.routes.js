import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import { sendEvent } from "../kafka/producer.js";

const router = Router();

// ----------------------
// REGISTER
// ----------------------
router.post("/register", async (req, res) => {
  try {
    const { firstName, lastName, email, password, role } = req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashed,
      role: role || "customer",
    });

    // Kafka event (optional)
    await sendEvent("user-events", {
      type: "user_registered",
      userId: user._id,
      email: user.email
    });

    return res.json({ message: "User registered", userId: user._id });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

// ----------------------
// LOGIN
// ----------------------
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    return res.json({ token });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});


router.post("/getUserByEmail", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    res.json({ user });

  } catch (err) {
    res.status(500).json({ message: "Error fetching user" });
  }
});

export default router;
