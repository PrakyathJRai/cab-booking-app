
import { Router } from "express";

import { getAllAdminRides } from "../controllers/adminRideController.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = Router();

// Get all rides (Admin only)
router.get("/", authMiddleware, getAllAdminRides);

export default router;
