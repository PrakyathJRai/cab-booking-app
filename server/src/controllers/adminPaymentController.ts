import type { Request, Response } from "express";
import prisma from "../config/prisma.js";

export const getAllAdminPayments = async (
  _req: Request,
  res: Response
) => {
  try {
    const authUser = res.locals.authUser as {
      userId: string;
      role: string;
    };

    // Admin authorization
    if (authUser.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only admins can access payment management.",
      });
    }

    // Retrieve all payment records
    const payments = await prisma.payment.findMany({
      include: {
        ride: {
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
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Calculate payment summary
    const totalPayments = payments.length;

    const paidPayments = payments.filter(
      (payment) => payment.status === "PAID"
    );

    const pendingPayments = payments.filter(
      (payment) => payment.status === "PENDING"
    );

    const failedPayments = payments.filter(
      (payment) => payment.status === "FAILED"
    );

    const totalRevenue = paidPayments.reduce(
      (total, payment) => total + payment.amount,
      0
    );

    return res.status(200).json({
      success: true,
      message: "All payments retrieved successfully.",
      summary: {
        totalPayments,
        paidPayments: paidPayments.length,
        pendingPayments: pendingPayments.length,
        failedPayments: failedPayments.length,
        totalRevenue,
      },
      payments,
    });
  } catch (error) {
    console.error("Admin get all payments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve payment records.",
    });
  }
};