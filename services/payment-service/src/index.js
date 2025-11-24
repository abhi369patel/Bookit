import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import { connectDB } from "./config/db.js";

dotenv.config();
const app = express();

app.use(express.json());
app.use(cors());

// MongoDB connection
connectDB();

// Health check
app.get("/health", (req, res) => {
  res.json({
    service: process.env.SERVICE_NAME,
    status: "OK",
  });
});

// Routes (example)
import exampleRoutes from "./routes/example.routes.js";
app.use("/api", exampleRoutes);

const PORT = process.env.PORT || 3005;
app.listen(PORT, () =>
  console.log(`${process.env.SERVICE_NAME} running on port ${PORT}`)
);
