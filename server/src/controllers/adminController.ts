import type { Request, Response } from "express";
import prisma from "../config/prisma.js";

// GET ALL USERS
export const getAllUsers = async (_req: Request, res: Response) => {
  try {
    const authUser = res.locals.authUser;

    if (authUser?.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only admins can access user management.",
      });
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      message: "Users retrieved successfully.",
      totalUsers: users.length,
      users,
    });
  } catch (error) {
    console.error("Get all users error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve users.",
    });
  }
};

// ACTIVATE / DEACTIVATE USER
export const updateUserStatus = async (
  req: Request,
  res: Response
) => {
  try {
    const authUser = res.locals.authUser as {
      userId: string;
      role: string;
    };

    if (authUser?.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only admins can manage user accounts.",
      });
    }

    const userId = req.params.userId;

    if (typeof userId !== "string" || !userId.trim()) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    // Find target user
    const targetUser = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        name: true,
        role: true,
        isActive: true,
      },
    });

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Protect admin accounts from being modified through this endpoint
    if (targetUser.role === "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Administrator accounts cannot be deactivated here.",
      });
    }

    // Avoid unnecessary updates
    if (targetUser.isActive === isActive) {
      return res.status(200).json({
        success: true,
        message: `User account is already ${isActive ? "active" : "deactivated"}.`,
        user: targetUser,
      });
    }

    const updatedUser = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        isActive,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: isActive
        ? "User account activated successfully."
        : "User account deactivated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update user status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update user account status.",
    });
  }
};