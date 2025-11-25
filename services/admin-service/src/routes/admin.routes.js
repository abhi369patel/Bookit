import { Router } from "express";
import { adminLogin } from "../controllers/auth.controller.js";
import { createFlight, updateFlight, deleteFlight, listFlights } from "../controllers/admin.controller.js";
import { verifyAdmin } from "../middleware/verifyAdmin.js";

const router = Router();

// PUBLIC route
router.post("/login", adminLogin);

// PROTECTED routes
router.post("/flights/create", verifyAdmin, createFlight);
router.put("/flights/:id", verifyAdmin, updateFlight);
router.delete("/flights/:id", verifyAdmin, deleteFlight);
router.get("/flights", verifyAdmin, listFlights);

export default router;
