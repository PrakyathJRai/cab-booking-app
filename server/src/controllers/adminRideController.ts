
import type { Request, Response } from "express";
import prisma from "../config/prisma.js";

export const getAllAdminRides = async (
  _req: Request,
  res: Response
) => {
  try {
    const authUser = res.locals.authUser;

    // Only admins can access all ride records
    if (authUser?.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only admins can access ride management.",
      });
    }

    const rides = await prisma.ride.findMany({
      include: {
        rider: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        driver: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        payment: {
          select: {
            id: true,
            amount: true,
            status: true,
            method: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      message: "All rides retrieved successfully.",
      totalRides: rides.length,
      rides,
    });
  } catch (error) {
    console.error("Admin get all rides error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve ride records.",
    });
  }
};
