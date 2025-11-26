import { kafka } from "../config/kafka.js";
import Price from "../models/Price.js";
import { calculateDynamicPrice } from "../logic/priceCalculator.js";
import { setCache } from "../config/redis.js";
import { sendEvent } from "./producer.js";

export const startConsumer = async () => {
  const consumer = kafka.consumer({ groupId: "pricing-service-group" });

  await consumer.connect();
  await consumer.subscribe({ topic: "flight-events", fromBeginning: true });
  await consumer.subscribe({ topic: "booking-events", fromBeginning: true });

  await consumer.run({
    eachMessage: async ({ topic, message }) => {
      const data = JSON.parse(message.value.toString());

      if (topic === "flight-events" && data.type === "flight_created") {

        console.log("\nFLIGHT CREATED EVENT RECEIVED");
        console.log("Flight ID:", data.flightId);
        console.log("Base Price:", data.basePrice);
        console.log("Total Seats:", data.seatsTotal);
        console.log("======================================================\n");

        const newPrice = await Price.create({
          flightId: data.flightId,
          basePrice: data.basePrice,
          currentPrice: data.basePrice,
          seatsTotal: data.seatsTotal,   // ✅ direct from event
          seatsBooked: 0
        });

        await setCache(`price:${data.flightId}`, newPrice);
      }

      if (topic === "booking-events" && data.type === "seat_booked") {
        const doc = await Price.findOne({ flightId: data.flightId });
        if (!doc) return;

        doc.seatsBooked += data.seatsBooked;
        doc.currentPrice = calculateDynamicPrice(doc);
        await doc.save();

        await setCache(`price:${data.flightId}`, doc);

        await sendEvent("price-events", {
          type: "price_updated",
          flightId: doc.flightId,
          newPrice: doc.currentPrice
        });
      }
    }
  });

  console.log("Pricing consumer running...");
};
