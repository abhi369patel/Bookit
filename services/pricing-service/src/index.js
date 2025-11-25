import express from "express";
import dotenv from "dotenv";
import cors from "cors";

// import { connectDB } from "./config/db.js";
import { connectDB } from "./config/db.js";
import pricingRoutes from "./routes/pricing.routes.js";
import { startConsumer } from "./kafka/consumer.js";

dotenv.config();
const app = express();

app.use(express.json());
app.use(cors());

connectDB();
startConsumer();

// console.log("KAFKA_BROKER =", process.env.KAFKA_BROKER);

app.get("/health", (req, res) => {
  res.json({ service: "pricing-service", status: "OK" });
});

app.use("/api/pricing", pricingRoutes);

app.listen(process.env.PORT, () =>
  console.log(`Pricing Service running on port ${process.env.PORT}`)
);
