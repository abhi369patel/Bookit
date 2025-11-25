import { kafka } from "../config/kafka.js";

const producer = kafka.producer();

export const sendEvent = async (topic, message) => {
  try {
    await producer.connect();
    await producer.send({
      topic,
      messages: [{ value: JSON.stringify(message) }],
    });

    console.log(`[Kafka] Event sent → ${topic}`);

  } catch (err) {
    console.error("Kafka error:", err);
  }
};
