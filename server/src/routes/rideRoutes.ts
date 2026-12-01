
import { Router } from "express";
import {
  createRide,
  getAvailableRides,
  acceptRide,
  startRide,
  completeRide,
  getMyRides,
  cancelRide,
} from "../controllers/rideController.js";

import authMiddleware from "../middlewares/authMiddleware.js";

const router = Router();

router.post("/", authMiddleware, createRide);
router.get("/available", authMiddleware, getAvailableRides);
router.get("/history", authMiddleware, getMyRides);
router.patch("/:rideId/accept", authMiddleware, acceptRide);
router.patch("/:rideId/start", authMiddleware, startRide);
router.patch("/:rideId/complete", authMiddleware, completeRide);
router.patch("/:rideId/cancel", authMiddleware, cancelRide);

export default router;
