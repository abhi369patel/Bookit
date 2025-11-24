import { kafka } from "../config/kafka.js";

export const startConsumer = async (topic, handler) => {
  const consumer = kafka.consumer({
    groupId: `${process.env.SERVICE_NAME}-group`,
  });

  await consumer.connect();
  await consumer.subscribe({ topic });

  console.log(`[Kafka] Listening on ${topic}`);

  await consumer.run({
    eachMessage: async ({ message }) => {
      handler(JSON.parse(message.value.toString()));
    },
  });
};
