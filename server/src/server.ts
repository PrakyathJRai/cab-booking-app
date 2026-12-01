
import "dotenv/config";
import express from "express";
import cors from "cors";
import prisma from "./config/prisma.js";

import authRoutes from "./routes/authRoutes.js";
import rideRoutes from "./routes/rideRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import adminRideRoutes from "./routes/adminRideRoutes.js";
import adminPaymentRoutes from "./routes/adminPaymentRoutes.js";

const app = express();

// Allowed frontend origins
const allowedOrigins = [
  "http://localhost:5173",
  "https://cab-booking-app-mauve.vercel.app",
  process.env.CLIENT_URL,
].filter((origin): origin is string => Boolean(origin))
 .map((origin) => origin.replace(/\/$/, ""));

// CORS configuration
const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    // Allow requests without an Origin header
    if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
      callback(null, true);
    } else {
      console.error("Blocked by CORS:", origin);
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));

// Handle preflight requests
app.options(/.*/, cors(corsOptions));

app.use(express.json());

// Health check
app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "Cab Booking API is running!",
      database: "connected",
    });
  } catch (error) {
    console.error("Database connection failed:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Ride routes
app.use("/api/rides", rideRoutes);

// Payment routes
app.use("/api/payments", paymentRoutes);

// Statistics routes
app.use("/api/stats", statsRoutes);

// Admin routes
app.use("/api/admin", adminRoutes);
app.use("/api/admin/rides", adminRideRoutes);
app.use("/api/admin/payments", adminPaymentRoutes);

// Server configuration
const PORT = Number(process.env.PORT) || 5001;

app.listen(PORT, () => {
  console.log(`Cab Booking API running on port ${PORT}`);
  console.log("Allowed frontend origins:", allowedOrigins);
});
