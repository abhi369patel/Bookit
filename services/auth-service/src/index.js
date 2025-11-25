import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";

dotenv.config();
const app = express();

app.use(express.json());
app.use(cors());

// Connect to DB
connectDB();

// Health check
app.get("/health", (req, res) => {
  res.json({
    service: process.env.SERVICE_NAME,
    status: "OK"
  });
});

// Routes
app.use("/api/auth", authRoutes);

const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`Auth Service running on port ${PORT}`);
});
