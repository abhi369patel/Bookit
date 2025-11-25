import { kafka } from "../config/kafka.js";
import { 
  sendBookingConfirmed, 
  sendReservationExpired, 
  sendPaymentReceived 
} from "../controllers/notify.controller.js";

export const runNotificationConsumer = async () => {
  try {
    const consumer = kafka.consumer({ groupId: "notification-service-group" });

    await consumer.connect();
    console.log("[Kafka] Notification service connected");

    await consumer.subscribe({ topic: "booking-events", fromBeginning: false });
    await consumer.subscribe({ topic: "payment-events", fromBeginning: false }); // optional
    await consumer.subscribe({ topic: "reservation-events", fromBeginning: false }); // optional

    await consumer.run({
      eachMessage: async ({ topic, message }) => {
        const data = JSON.parse(message.value.toString());

        console.log("\n🔔 Notification Event Received:", data);

        if (topic === "booking-events" && data.type === "booking_confirmed") {
          sendBookingConfirmed(data);
        }

        if (topic === "reservation-events" && data.type === "reservation_expired") {
          sendReservationExpired(data);
        }

        if (topic === "payment-events" && data.type === "payment_completed") {
          sendPaymentReceived(data);
        }
      }
    });
  } catch (err) {
    console.error("Notification Consumer Error:", err.message);
  }
};
