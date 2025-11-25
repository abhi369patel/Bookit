import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    console.log("[DB] Connecting to:", process.env.MONGO_URI);

    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "flight_booking_system",
    });

    console.log(`[MongoDB] Connected for ${process.env.SERVICE_NAME}`);

  } catch (err) {
    console.error("MongoDB Error:", err);
    process.exit(1);
  }
};
