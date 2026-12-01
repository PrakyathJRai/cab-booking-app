import { Router } from "express";

import {
  createPayment,
  updatePaymentStatus,
} from "../controllers/paymentController.js";

import authMiddleware from "../middlewares/authMiddleware.js";

const router = Router();

router.post("/:rideId", authMiddleware, createPayment);

router.patch("/:paymentId/status", authMiddleware, updatePaymentStatus);

export default router;