import { Router } from "express";
import {
  getRiderStats,
  getAdminStats,
} from "../controllers/statsController.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/rider", authMiddleware, getRiderStats);
router.get("/admin", authMiddleware, getAdminStats);

export default router;