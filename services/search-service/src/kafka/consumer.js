// import { kafka } from "../config/kafka.js";

// export const startConsumer = async (topic, handler) => {
//   const consumer = kafka.consumer({
//     groupId: `${process.env.SERVICE_NAME}-group`,
//   });

//   await consumer.connect();
//   await consumer.subscribe({ topic });

//   console.log(`[Kafka] Listening on ${topic}`);

//   await consumer.run({
//     eachMessage: async ({ message }) => {
//       handler(JSON.parse(message.value.toString()));
//     },
//   });
// };



import { kafka } from "../config/kafka.js";
import { redis } from "../config/redis.js";

export const runSearchConsumer = async () => {
  try {

    const consumer = kafka.consumer({ groupId: "search-service-group" });

    await consumer.connect();
    console.log("[Kafka] Search consumer connected");

    await consumer.subscribe({ topic: "price-events", fromBeginning: false });

    await consumer.run({
      eachMessage: async ({ topic, message }) => {
        const event = JSON.parse(message.value.toString());

        console.log("[Search Service] Kafka Event Received:", event);

        if (event.type === "price_updated") {
          console.log("[Cache] Price updated → clearing search cache...");
          await redis.del("search:*"); // simple wipe
          console.log("[Cache] Cleared successfully.\n");
        }
      }
    });
  } catch (err) {
    console.error("Search Consumer Error:", err);
  }
};
