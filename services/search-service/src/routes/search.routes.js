import express from "express";
import { searchFlights } from "../controllers/search.controller.js";

const router = express.Router();

router.get("/search", searchFlights);

export default router;
