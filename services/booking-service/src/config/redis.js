// import Redis from "ioredis";

// export const redis = new Redis({
//   host: process.env.REDIS_HOST,
//   port: process.env.REDIS_PORT,
// });



import Redis from "ioredis";
import dotenv from "dotenv";
dotenv.config();

export const redis = new Redis({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT
});

redis.on("connect", () => console.log("[Redis] Connected for booking-service"));
redis.on("error", (err) => console.log("Redis Error:", err));
