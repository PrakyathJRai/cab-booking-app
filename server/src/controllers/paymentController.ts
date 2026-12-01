
import type { Request, Response } from "express";
import prisma from "../config/prisma.js";

export const createPayment = async (req: Request, res: Response) => {
  try {
    const authUser = res.locals.authUser as {
      userId: string;
      role: string;
    };

    if (authUser.role !== "RIDER") {
      return res.status(403).json({
        success: false,
        message: "Only riders can create payments",
      });
    }

    const rideId = req.params.rideId;

    if (typeof rideId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid ride ID",
      });
    }

    const ride = await prisma.ride.findFirst({
      where: {
        id: rideId,
        riderId: authUser.userId,
        status: "COMPLETED",
      },
    });

    if (!ride) {
      return res.status(404).json({
        success: false,
        message: "Completed ride not found",
      });
    }

    const existingPayment = await prisma.payment.findUnique({
      where: { rideId },
    });

    if (existingPayment) {
      return res.status(409).json({
        success: false,
        message: "Payment already exists for this ride",
        payment: existingPayment,
      });
    }

    const payment = await prisma.payment.create({
      data: {
        rideId,
        amount: ride.fare,
        method: "CASH",
        status: "PENDING",
      },
    });

    return res.status(201).json({
      success: true,
      message: "Payment record created successfully",
      payment,
    });
  } catch (error) {
    console.error("Create payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create payment",
    });
  }
};


export const updatePaymentStatus = async (
  req: Request,
  res: Response
) => {
  try {
    const authUser = res.locals.authUser as {
      userId: string;
      role: string;
    };

    if (authUser.role !== "RIDER") {
      return res.status(403).json({
        success: false,
        message: "Only riders can update payment status",
      });
    }

    const paymentId = req.params.paymentId;

    if (typeof paymentId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID",
      });
    }

    const { status } = req.body;

    if (status !== "PAID" && status !== "FAILED") {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status",
      });
    }

    const payment = await prisma.payment.findFirst({
      where: {
        id: paymentId,
        ride: {
          riderId: authUser.userId,
          status: "COMPLETED",
        },
      },
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    if (payment.status !== "PENDING") {
      return res.status(409).json({
        success: false,
        message: "Payment has already been processed",
      });
    }

    const updatedPayment = await prisma.payment.update({
      where: { id: paymentId },
      data: { status },
    });

    return res.status(200).json({
      success: true,
      message: "Payment status updated successfully",
      payment: updatedPayment,
    });
  } catch (error) {
    console.error("Update payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update payment status",
    });
  }
};
