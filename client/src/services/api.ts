
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api";

// ==============================
// AUTHENTICATION & USER
// ==============================

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: "RIDER" | "DRIVER" | "ADMIN";
  isActive?: boolean;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user: User;
  token: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: "RIDER" | "DRIVER";
}

export interface LoginData {
  email: string;
  password: string;
}

export interface UpdateProfileData {
  name: string;
  phone?: string | null;
}

export interface UpdateProfileResponse {
  success: boolean;
  message: string;
  user: User;
}

// ==============================
// RIDE & PAYMENT TYPES
// ==============================

export type RideStatus =
  | "REQUESTED"
  | "ACCEPTED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus =
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "REFUNDED";

export interface Payment {
  id: string;
  amount: number;
  status: PaymentStatus;
  method?: string | null;
  rideId: string;
  createdAt: string;
}

export interface Ride {
  id: string;
  pickup: string;
  destination: string;
  fare: number;
  status: RideStatus;
  riderId: string;
  driverId?: string | null;
  createdAt: string;
  updatedAt: string;
  rider?: Pick<User, "id" | "name" | "email" | "phone">;
  driver?: Pick<User, "id" | "name" | "email" | "phone"> | null;
  payment?: Payment | null;
}

export interface RideResponse {
  success: boolean;
  message: string;
  ride: Ride;
}

export interface RidesResponse {
  success: boolean;
  message: string;
  rides: Ride[];
}

// ==============================
// RIDER STATISTICS
// ==============================

export interface RiderStats {
  totalRides: number;
  completedRides: number;
  cancelledRides: number;
  totalSpent: number;
}

export interface RiderStatsResponse {
  success: boolean;
  message: string;
  stats: RiderStats;
}

export interface PaymentResponse {
  success: boolean;
  message: string;
  payment: Payment;
}

// ==============================
// COMMON API REQUEST
// ==============================

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data as T;
}

// ==============================
// AUTHENTICATION APIs
// ==============================

export const registerUser = (userData: RegisterData) =>
  apiRequest<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });

export const loginUser = (loginData: LoginData) =>
  apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(loginData),
  });

export const getCurrentUser = (token: string) =>
  apiRequest<{ success: boolean; user: User }>("/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });

export const updateProfile = (
  token: string,
  profileData: UpdateProfileData
) =>
  apiRequest<UpdateProfileResponse>("/auth/profile", {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(profileData),
  });

// ==============================
// RIDER APIs
// ==============================

export const createRide = (
  token: string,
  pickup: string,
  destination: string
) =>
  apiRequest<RideResponse>("/rides", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ pickup, destination }),
  });

export const getMyRides = (token: string) =>
  apiRequest<RidesResponse>("/rides/history", {
    headers: { Authorization: `Bearer ${token}` },
  });

export const cancelRide = (token: string, rideId: string) =>
  apiRequest<RideResponse>(
    `/rides/${encodeURIComponent(rideId)}/cancel`,
    {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    }
  );

export const getRiderStats = (token: string) =>
  apiRequest<RiderStatsResponse>("/stats/rider", {
    headers: { Authorization: `Bearer ${token}` },
  });

// ==============================
// DRIVER APIs
// ==============================

export const getAvailableRides = (token: string) =>
  apiRequest<RidesResponse>("/rides/available", {
    headers: { Authorization: `Bearer ${token}` },
  });

export const acceptRide = (token: string, rideId: string) =>
  apiRequest<RideResponse>(
    `/rides/${encodeURIComponent(rideId)}/accept`,
    {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    }
  );

export const startRide = (token: string, rideId: string) =>
  apiRequest<RideResponse>(
    `/rides/${encodeURIComponent(rideId)}/start`,
    {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    }
  );

export const completeRide = (token: string, rideId: string) =>
  apiRequest<RideResponse>(
    `/rides/${encodeURIComponent(rideId)}/complete`,
    {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    }
  );

// ==============================
// PAYMENT APIs
// ==============================

// Creates a pending payment for a completed ride.
export const createPayment = (token: string, rideId: string) =>
  apiRequest<PaymentResponse>(
    `/payments/${encodeURIComponent(rideId)}`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }
  );

// Payment confirmation is simulated; no real money is collected.
export const updatePaymentStatus = (
  token: string,
  paymentId: string,
  status: "PAID" | "FAILED"
) =>
  apiRequest<PaymentResponse>(
    `/payments/${encodeURIComponent(paymentId)}/status`,
    {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    }
  );

// ==============================
// ADMIN STATISTICS
// ==============================

export interface AdminStats {
  totalUsers: number;
  totalRiders: number;
  totalDrivers: number;
  totalRides: number;
  completedRides: number;
  cancelledRides: number;
  totalPayments: number;
  totalRevenue: number;
}

export interface AdminStatsResponse {
  success: boolean;
  message: string;
  stats: AdminStats;
}

export const getAdminStats = (token: string) =>
  apiRequest<AdminStatsResponse>("/stats/admin", {
    headers: { Authorization: `Bearer ${token}` },
  });

// ==============================
// ADMIN USER MANAGEMENT
// ==============================

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "RIDER" | "DRIVER" | "ADMIN";
  isActive: boolean;
  createdAt: string;
}

export interface AdminUsersResponse {
  success: boolean;
  message: string;
  totalUsers: number;
  users: AdminUser[];
}

export interface UpdateAdminUserStatusResponse {
  success: boolean;
  message: string;
  user: AdminUser;
}

// Fetch all registered users.
export const getAllUsers = (token: string) =>
  apiRequest<AdminUsersResponse>("/admin/users", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

// Activate or deactivate a user account.
export const updateUserStatus = (
  token: string,
  userId: string,
  isActive: boolean
) =>
  apiRequest<UpdateAdminUserStatusResponse>(
    `/admin/users/${encodeURIComponent(userId)}/status`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ isActive }),
    }
  );

// ==============================
// ADMIN RIDE MANAGEMENT
// ==============================

export interface AdminRidePayment {
  id: string;
  amount: number;
  status: PaymentStatus;
  method: string | null;
}

export interface AdminRide {
  id: string;
  pickup: string;
  destination: string;
  fare: number;
  status: RideStatus;
  riderId: string;
  driverId: string | null;
  createdAt: string;
  updatedAt: string;

  rider: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };

  driver: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  } | null;

  payment: AdminRidePayment | null;
}

export interface AdminRidesResponse {
  success: boolean;
  message: string;
  totalRides: number;
  rides: AdminRide[];
}

export const getAllAdminRides = (token: string) =>
  apiRequest<AdminRidesResponse>("/admin/rides", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

// ==============================
// ADMIN PAYMENT MANAGEMENT
// ==============================

export interface AdminPayment {
  id: string;
  amount: number;
  status: PaymentStatus;
  method: string | null;
  rideId: string;
  createdAt: string;

  ride: {
    id: string;
    pickup: string;
    destination: string;
    fare: number;
    status: RideStatus;

    rider: {
      id: string;
      name: string;
      email: string;
      phone: string | null;
    };

    driver: {
      id: string;
      name: string;
      email: string;
      phone: string | null;
    } | null;
  };
}

export interface AdminPaymentSummary {
  totalPayments: number;
  paidPayments: number;
  pendingPayments: number;
  failedPayments: number;
  totalRevenue: number;
}

export interface AdminPaymentsResponse {
  success: boolean;
  message: string;
  summary: AdminPaymentSummary;
  payments: AdminPayment[];
}

export const getAllAdminPayments = (token: string) =>
  apiRequest<AdminPaymentsResponse>("/admin/payments", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
