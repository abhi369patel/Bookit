import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { runNotificationConsumer } from "./kafka/consumer.js";

dotenv.config();
const app = express();

app.use(express.json());
app.use(cors());

app.get("/health", (req, res) => {
  res.json({ service: "notification-service", status: "OK" });
});

// Start Kafka listener
runNotificationConsumer();

const PORT = process.env.PORT;
app.listen(PORT, () =>
  console.log(`Notification Service running on port ${PORT}`)
);
