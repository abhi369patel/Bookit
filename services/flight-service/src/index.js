import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import { connectDB } from "./config/db.js";
import flightRoutes from "./routes/flight.routes.js";

dotenv.config();
const app = express();

app.use(express.json());
app.use(cors());

connectDB();

app.get("/health", (req, res) => {
  res.json({ service: "flight-service", status: "OK" });
});

app.use("/api/flights", flightRoutes);

const PORT = process.env.PORT;
app.listen(PORT, () => console.log(`Flight Service running on port ${PORT}`));
