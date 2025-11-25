import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import { runSearchConsumer } from "./kafka/consumer.js";

import { connectDB } from "./config/db.js";
import { redis } from "./config/redis.js";

import searchRoutes from "./routes/search.routes.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// Connect DB
connectDB();

app.get("/health", (req, res) => {
  res.json({ service: "search-service", status: "OK" });
});

app.use("/api/search", searchRoutes);

const PORT = process.env.PORT;

app.listen(PORT, () => {
  console.log(`Search Service running on port ${PORT}`);
  runSearchConsumer();  // ← start Kafka consumer here
});

