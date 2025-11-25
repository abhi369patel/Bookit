import { redis } from "../config/redis.js";
import { v4 as uuidv4 } from "uuid";

const RESERV_PREFIX = "reservation:";

export const makeReservationKey = (bookingId) => `${RESERV_PREFIX}${bookingId}`;

export const createReservation = async (bookingId, flightId, seats, ttlSeconds) => {
  const key = makeReservationKey(bookingId);
  const val = JSON.stringify({ flightId, seats });
  await redis.set(key, val, "EX", ttlSeconds);
  return key;
};

export const removeReservation = async (bookingId) => {
  const key = makeReservationKey(bookingId);
  return await redis.del(key);
};

export const getReservation = async (bookingId) => {
  const key = makeReservationKey(bookingId);
  const raw = await redis.get(key);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
};

export const getReservedCountForFlight = async (flightId) => {
  const keys = await redis.keys("reservation:*");
  if (!keys.length) return 0;
  let total = 0;
  const pipeline = redis.pipeline();
  keys.forEach((k) => pipeline.get(k));
  const results = await pipeline.exec(); // returns array [null, val] pairs
  for (const r of results) {
    const val = r[1];
    if (!val) continue;
    try {
      const obj = JSON.parse(val);
      if (obj.flightId === flightId) total += Number(obj.seats || 0);
    } catch (e) {}
  }
  return total;
};
