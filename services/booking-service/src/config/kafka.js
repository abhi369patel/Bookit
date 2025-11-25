import { Kafka } from "kafkajs";
import dotenv from "dotenv";
dotenv.config();

export const kafka = new Kafka({
  clientId: process.env.SERVICE_NAME || "booking-service",
  brokers: [process.env.KAFKA_BROKER]
});
