
import type { Request, Response } from "express";
import prisma from "../config/prisma.js";

export const createRide = async (req: Request, res: Response) => {
  try {
    const authUser = res.locals.authUser as {
      userId: string;
      role: string;
    };

    const { pickup, destination } = req.body;

    if (!pickup || !destination) {
      return res.status(400).json({
        success: false,
        message: "Pickup and destination are required",
      });
    }

    if (authUser.role !== "RIDER") {
      return res.status(403).json({
        success: false,
        message: "Only riders can request rides",
      });
    }

    // Temporary fare calculation
    const fare = 100;

    const ride = await prisma.ride.create({
      data: {
        pickup,
        destination,
        fare,
        riderId: authUser.userId,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Ride requested successfully",
      ride,
    });
  } catch (error) {
    console.error("Create ride error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create ride",
    });
  }
};


export const getAvailableRides = async (_req: Request, res: Response) => {
  try {
    const rides = await prisma.ride.findMany({
      where: {
        status: "REQUESTED",
        driverId: null,
      },
      include: {
        rider: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      rides,
    });
  } catch (error) {
    console.error("Get available rides error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch available rides",
    });
  }
};

export const acceptRide = async (req: Request, res: Response) => {
  try {
    const authUser = res.locals.authUser as {
      userId: string;
      role: string;
    };

    if (authUser.role !== "DRIVER") {
      return res.status(403).json({
        success: false,
        message: "Only drivers can accept rides",
      });
    }

    const rideId = req.params.rideId;

if (typeof rideId !== "string") {
  return res.status(400).json({
    success: false,
    message: "Invalid ride ID",
  });
}

    const result = await prisma.ride.updateMany({
      where: {
        id: rideId,
        status: "REQUESTED",
        driverId: null,
      },
      data: {
        driverId: authUser.userId,
        status: "ACCEPTED",
      },
    });

    if (result.count === 0) {
      return res.status(409).json({
        success: false,
        message: "Ride is unavailable or already accepted",
      });
    }

    const ride = await prisma.ride.findUnique({
      where: { id: rideId },
    });

    return res.status(200).json({
      success: true,
      message: "Ride accepted successfully",
      ride,
    });
  } catch (error) {
    console.error("Accept ride error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to accept ride",
    });
  }
};


export const startRide = async (req: Request, res: Response) => {
  try {
    const authUser = res.locals.authUser as {
      userId: string;
      role: string;
    };

    if (authUser.role !== "DRIVER") {
      return res.status(403).json({
        success: false,
        message: "Only drivers can start rides",
      });
    }

    const rideId = req.params.rideId;

    if (typeof rideId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid ride ID",
      });
    }

    const result = await prisma.ride.updateMany({
      where: {
        id: rideId,
        driverId: authUser.userId,
        status: "ACCEPTED",
      },
      data: {
        status: "IN_PROGRESS",
      },
    });

    if (result.count === 0) {
      return res.status(409).json({
        success: false,
        message: "Ride cannot be started",
      });
    }

    const ride = await prisma.ride.findUnique({
      where: { id: rideId },
    });

    return res.status(200).json({
      success: true,
      message: "Ride started successfully",
      ride,
    });
  } catch (error) {
    console.error("Start ride error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to start ride",
    });
  }
};

export const completeRide = async (req: Request, res: Response) => {
  try {
    const authUser = res.locals.authUser as {
      userId: string;
      role: string;
    };

    if (authUser.role !== "DRIVER") {
      return res.status(403).json({
        success: false,
        message: "Only drivers can complete rides",
      });
    }

    const rideId = req.params.rideId;

    if (typeof rideId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid ride ID",
      });
    }

    const result = await prisma.ride.updateMany({
      where: {
        id: rideId,
        driverId: authUser.userId,
        status: "IN_PROGRESS",
      },
      data: {
        status: "COMPLETED",
      },
    });

    if (result.count === 0) {
      return res.status(409).json({
        success: false,
        message: "Ride cannot be completed",
      });
    }

    const ride = await prisma.ride.findUnique({
      where: { id: rideId },
    });

    return res.status(200).json({
      success: true,
      message: "Ride completed successfully",
      ride,
    });
  } catch (error) {
    console.error("Complete ride error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to complete ride",
    });
  }
};


export const getMyRides = async (req: Request, res: Response) => {
  try {
    const authUser = res.locals.authUser as {
      userId: string;
      role: string;
    };

    const rides = await prisma.ride.findMany({
      where:
        authUser.role === "RIDER"
          ? { riderId: authUser.userId }
          : authUser.role === "DRIVER"
          ? { driverId: authUser.userId }
          : {},
      include: {
        payment: true,
        rider: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        driver: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      count: rides.length,
      rides,
    });
  } catch (error) {
    console.error("Get ride history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch ride history",
    });
  }
};


export const cancelRide = async (req: Request, res: Response) => {
  try {
    const authUser = res.locals.authUser as {
      userId: string;
      role: string;
    };

    const rideId = req.params.rideId;

    if (typeof rideId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid ride ID",
      });
    }

    if (authUser.role !== "RIDER" && authUser.role !== "DRIVER") {
      return res.status(403).json({
        success: false,
        message: "Only riders and drivers can cancel rides",
      });
    }

const allowedStatuses: ("REQUESTED" | "ACCEPTED")[] =
  authUser.role === "RIDER"
    ? ["REQUESTED", "ACCEPTED"]
    : ["ACCEPTED"];

    const result = await prisma.ride.updateMany({
      where: {
        id: rideId,
        status: {
          in: allowedStatuses,
        },
        ...(authUser.role === "RIDER"
          ? { riderId: authUser.userId }
          : { driverId: authUser.userId }),
      },
      data: {
        status: "CANCELLED",
      },
    });

    if (result.count === 0) {
      return res.status(409).json({
        success: false,
        message: "Ride cannot be cancelled. Check ownership or ride status.",
      });
    }

    const ride = await prisma.ride.findUnique({
      where: { id: rideId },
    });

    return res.status(200).json({
      success: true,
      message: "Ride cancelled successfully",
      ride,
    });
  } catch (error) {
    console.error("Cancel ride error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel ride",
    });
  }
};
