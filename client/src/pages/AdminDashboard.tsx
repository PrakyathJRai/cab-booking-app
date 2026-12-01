import { useEffect, useState } from "react";

import {
  Activity,
  CarFront,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Users,
  UserRound,
  XCircle,
} from "lucide-react";

import {
  getAdminStats,
  type AdminStats,
  type User,
} from "../services/api";

import AdminUsers from "./AdminUsers";
import AdminRides from "./AdminRides";
import AdminPayments from "./AdminPayments";

import "./AdminDashboard.css";

interface AdminDashboardProps {
  user: User;
  onLogout: () => void;
}

const emptyStats: AdminStats = {
  totalUsers: 0,
  totalRiders: 0,
  totalDrivers: 0,
  totalRides: 0,
  completedRides: 0,
  cancelledRides: 0,
  totalPayments: 0,
  totalRevenue: 0,
};

export default function AdminDashboard({
  user,
  onLogout,
}: AdminDashboardProps) {
  const [stats, setStats] = useState<AdminStats>(emptyStats);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [activeView, setActiveView] = useState<
    "overview" | "users" | "rides" | "payments"
  >("overview");

  const fetchStats = async (showLoader = false) => {
    const token = sessionStorage.getItem("cabgo_token");

    if (!token) {
      setError("Your session has expired. Please sign in again.");
      setLoading(false);
      return;
    }

    if (showLoader) {
      setRefreshing(true);
    }

    setError("");

    try {
      const response = await getAdminStats(token);
      setStats(response.stats);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load admin statistics."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void fetchStats();
  }, []);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const statCards = [
    {
      label: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "green",
      description: "Registered accounts",
    },
    {
      label: "Total Riders",
      value: stats.totalRiders,
      icon: UserRound,
      color: "orange",
      description: "Rider accounts",
    },
    {
      label: "Total Drivers",
      value: stats.totalDrivers,
      icon: CarFront,
      color: "blue",
      description: "Driver accounts",
    },
    {
      label: "Total Rides",
      value: stats.totalRides,
      icon: Activity,
      color: "purple",
      description: "All ride bookings",
    },
    {
      label: "Completed Rides",
      value: stats.completedRides,
      icon: CheckCircle2,
      color: "green",
      description: "Successfully completed",
    },
    {
      label: "Cancelled Rides",
      value: stats.cancelledRides,
      icon: XCircle,
      color: "red",
      description: "Cancelled bookings",
    },
    {
      label: "Total Payments",
      value: stats.totalPayments,
      icon: CircleDollarSign,
      color: "blue",
      description: "Payment records",
    },
    {
      label: "Total Revenue",
      value: formatCurrency(stats.totalRevenue),
      icon: TrendingUp,
      color: "orange",
      description: "Payments marked as paid",
    },
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand-icon">
            <CarFront size={25} />
          </span>

          <span>
            CabGo<span className="admin-brand-dot">.</span>
          </span>
        </div>

        <div className="admin-sidebar-label">
          WORKSPACE
        </div>

        <nav className="admin-navigation">
          {/* Overview */}
          <button
            className={`admin-nav-item ${
              activeView === "overview" ? "active" : ""
            }`}
            onClick={() => setActiveView("overview")}
          >
            <LayoutDashboard size={19} />
            <span>Overview</span>
          </button>

          {/* Users */}
          <button
            className={`admin-nav-item ${
              activeView === "users" ? "active" : ""
            }`}
            onClick={() => setActiveView("users")}
          >
            <Users size={19} />
            <span>Users</span>
          </button>

          {/* Rides */}
          <button
            className={`admin-nav-item ${
              activeView === "rides" ? "active" : ""
            }`}
            onClick={() => setActiveView("rides")}
          >
            <CarFront size={19} />
            <span>Rides</span>
          </button>

          {/* Payments */}
          <button
            className={`admin-nav-item ${
              activeView === "payments" ? "active" : ""
            }`}
            onClick={() => setActiveView("payments")}
          >
            <CircleDollarSign size={19} />
            <span>Payments</span>
          </button>
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-security">
            <ShieldCheck size={20} />

            <div>
              <strong>Admin access</strong>
              <span>Protected workspace</span>
            </div>
          </div>

          <button
            className="admin-logout"
            onClick={onLogout}
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        {/* Top navigation */}
        <header className="admin-topbar">
          <div>
            <span className="admin-breadcrumb">
              CABGO / ADMIN
              {activeView === "users"
                ? " / USERS"
                : activeView === "rides"
                  ? " / RIDES"
                  : activeView === "payments"
                    ? " / PAYMENTS"
                    : ""}
            </span>

            <h2>
              {activeView === "users"
                ? "User Management"
                : activeView === "rides"
                  ? "Ride Management"
                  : activeView === "payments"
                    ? "Payment Management"
                    : "Platform Overview"}
            </h2>
          </div>

          <div className="admin-profile">
            <div className="admin-profile-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>

            <div className="admin-profile-details">
              <strong>{user.name}</strong>
              <span>Administrator</span>
            </div>
          </div>
        </header>

        {/* Users page */}
        {activeView === "users" ? (
          <AdminUsers
            onBack={() => setActiveView("overview")}
          />
        ) : activeView === "rides" ? (
          /* Rides page */
          <AdminRides
            onBack={() => setActiveView("overview")}
          />
        ) : activeView === "payments" ? (
          /* Payments page */
          <AdminPayments
            onBack={() => setActiveView("overview")}
          />
        ) : (
          /* Overview page */
          <>
            <section className="admin-welcome">
              <div>
                <span className="admin-welcome-tag">
                  <ShieldCheck size={15} />
                  ADMIN CONTROL CENTER
                </span>

                <h1>
                  Welcome back, {user.name.split(" ")[0]}!
                </h1>

                <p>
                  Here's an overview of what's happening across
                  your CabGo platform.
                </p>
              </div>

              <button
                className="admin-refresh-button"
                onClick={() => void fetchStats(true)}
                disabled={loading || refreshing}
              >
                <RefreshCw
                  size={17}
                  className={
                    refreshing ? "admin-spinning" : ""
                  }
                />

                {refreshing
                  ? "Refreshing..."
                  : "Refresh data"}
              </button>
            </section>

            {/* Statistics heading */}
            <section className="admin-section-heading">
              <div>
                <span>YOUR PLATFORM</span>
                <h2>Key statistics</h2>
              </div>

              <span className="admin-live-indicator">
                <span />
                Live data
              </span>
            </section>

            {error && (
              <div className="admin-error" role="alert">
                {error}

                <button
                  onClick={() => void fetchStats(true)}
                >
                  Try again
                </button>
              </div>
            )}

            {/* Statistics cards */}
            <section className="admin-stats-grid">
              {statCards.map((card) => {
                const Icon = card.icon;

                return (
                  <article
                    className="admin-stat-card"
                    key={card.label}
                  >
                    <div className="admin-stat-top">
                      <span
                        className={`admin-stat-icon ${card.color}`}
                      >
                        <Icon size={21} />
                      </span>

                      <span className="admin-stat-label">
                        {card.label}
                      </span>
                    </div>

                    <strong className="admin-stat-value">
                      {loading ? "—" : card.value}
                    </strong>

                    <span className="admin-stat-description">
                      {card.description}
                    </span>
                  </article>
                );
              })}
            </section>

            {/* Ride activity and revenue */}
            <section className="admin-bottom-grid">
              <article className="admin-info-card">
                <div className="admin-info-heading">
                  <div className="admin-info-icon">
                    <Activity size={20} />
                  </div>

                  <div>
                    <h3>Ride activity</h3>
                    <p>Current ride completion overview</p>
                  </div>
                </div>

                <div className="admin-activity-row">
                  <span>
                    <CheckCircle2 size={17} />
                    Completed rides
                  </span>

                  <strong>
                    {loading ? "—" : stats.completedRides}
                  </strong>
                </div>

                <div className="admin-activity-row">
                  <span>
                    <XCircle size={17} />
                    Cancelled rides
                  </span>

                  <strong>
                    {loading ? "—" : stats.cancelledRides}
                  </strong>
                </div>

                <div className="admin-activity-row">
                  <span>
                    <Clock3 size={17} />
                    Other rides
                  </span>

                  <strong>
                    {loading
                      ? "—"
                      : Math.max(
                          0,
                          stats.totalRides -
                            stats.completedRides -
                            stats.cancelledRides
                        )}
                  </strong>
                </div>
              </article>

              <article className="admin-info-card admin-revenue-card">
                <div className="admin-info-heading">
                  <div className="admin-info-icon revenue">
                    <CircleDollarSign size={20} />
                  </div>

                  <div>
                    <h3>Platform revenue</h3>
                    <p>Successfully paid transactions</p>
                  </div>
                </div>

                <strong className="admin-revenue-value">
                  {loading
                    ? "—"
                    : formatCurrency(stats.totalRevenue)}
                </strong>

                <div className="admin-revenue-note">
                  <ShieldCheck size={16} />
                  Based on payments marked as PAID
                </div>
              </article>
            </section>

            {/* Footer */}
            <footer className="admin-footer">
              <span>CabGo Admin Console</span>
              <span>
                Manage your platform with confidence.
              </span>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}