
import { Router } from "express";

import {
  register,
  login,
  getMe,
  updateProfile,
} from "../controllers/authController.js";

import authMiddleware from "../middlewares/authMiddleware.js";

const router = Router();

// User registration
router.post("/register", register);

// User login
router.post("/login", login);

// Get logged-in user's profile
router.get("/me", authMiddleware, getMe);

// Update logged-in user's profile
router.put("/profile", authMiddleware, updateProfile);

export default router;
