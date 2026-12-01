import { Router } from "express";
import {
  getAllAdminPayments,
} from "../controllers/adminPaymentController.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = Router();

// Get all payments (Admin only)
router.get("/", authMiddleware, getAllAdminPayments);

export default router;