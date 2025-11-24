import { kafka } from "../config/kafka.js";

const producer = kafka.producer();

export const sendEvent = async (topic, message) => {
  await producer.connect();
  await producer.send({
    topic,
    messages: [{ value: JSON.stringify(message) }],
  });
  console.log(`[Kafka] Event sent to ${topic}`);
};
