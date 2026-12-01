
import type { Request, Response } from "express";
import prisma from "../config/prisma.js";

export const getRiderStats = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const authUser = res.locals.authUser;

    if (!authUser || authUser.role !== "RIDER") {
      res.status(403).json({
        success: false,
        message: "Only riders can access these statistics.",
      });
      return;
    }

    const riderId = authUser.userId;

    const [
      totalRides,
      completedRides,
      cancelledRides,
      paidPayments,
    ] = await Promise.all([
      prisma.ride.count({
        where: { riderId },
      }),

      prisma.ride.count({
        where: {
          riderId,
          status: "COMPLETED",
        },
      }),

      prisma.ride.count({
        where: {
          riderId,
          status: "CANCELLED",
        },
      }),

      prisma.payment.aggregate({
        where: {
          status: "PAID",
          ride: {
            riderId,
          },
        },
        _sum: {
          amount: true,
        },
      }),
    ]);

    res.status(200).json({
      success: true,
      message: "Rider statistics fetched successfully.",
      stats: {
        totalRides,
        completedRides,
        cancelledRides,
        totalSpent: paidPayments._sum.amount ?? 0,
      },
    });
  } catch (error) {
    console.error("Error fetching rider statistics:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch rider statistics.",
    });
  }
};

export const getAdminStats = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const authUser = res.locals.authUser;

    if (!authUser || authUser.role !== "ADMIN") {
      res.status(403).json({
        success: false,
        message: "Only admins can access these statistics.",
      });
      return;
    }

    const [
      totalUsers,
      totalRiders,
      totalDrivers,
      totalRides,
      completedRides,
      cancelledRides,
      totalPayments,
      paidPayments,
    ] = await Promise.all([
      prisma.user.count(),

      prisma.user.count({
        where: { role: "RIDER" },
      }),

      prisma.user.count({
        where: { role: "DRIVER" },
      }),

      prisma.ride.count(),

      prisma.ride.count({
        where: { status: "COMPLETED" },
      }),

      prisma.ride.count({
        where: { status: "CANCELLED" },
      }),

      prisma.payment.count(),

      prisma.payment.aggregate({
        where: { status: "PAID" },
        _sum: { amount: true },
      }),
    ]);

    res.status(200).json({
      success: true,
      message: "Admin statistics fetched successfully.",
      stats: {
        totalUsers,
        totalRiders,
        totalDrivers,
        totalRides,
        completedRides,
        cancelledRides,
        totalPayments,
        totalRevenue: paidPayments._sum.amount ?? 0,
      },
    });
  } catch (error) {
    console.error("Error fetching admin statistics:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch admin statistics.",
    });
  }
};