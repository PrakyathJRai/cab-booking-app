import { Router } from "express";

import {
  getAllUsers,
  updateUserStatus,
} from "../controllers/adminController.js";

import authMiddleware from "../middlewares/authMiddleware.js";

const router = Router();

// Get all registered users
router.get("/users", authMiddleware, getAllUsers);

// Activate or deactivate a user
router.patch(
  "/users/:userId/status",
  authMiddleware,
  updateUserStatus
);

export default router;