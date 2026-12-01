
import { useEffect, useState } from "react";

import {
  Search,
  CarFront,
  RefreshCw,
  ArrowLeft,
  MapPin,
  CalendarDays,
  IndianRupee,
  UserRound,
} from "lucide-react";

import {
  getAllAdminRides,
  type AdminRide,
  type RideStatus,
} from "../services/api";

import "./AdminRides.css";

interface AdminRidesProps {
  onBack: () => void;
}

const statusOptions: Array<"ALL" | RideStatus> = [
  "ALL",
  "REQUESTED",
  "ACCEPTED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
];

const AdminRides = ({ onBack }: AdminRidesProps) => {
  const [rides, setRides] = useState<AdminRide[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | RideStatus
  >("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRides = async () => {
    try {
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("cabgo_token");

      if (!token) {
        throw new Error(
          "Your session has expired. Please sign in again."
        );
      }

      const response = await getAllAdminRides(token);

      if (!response.success) {
        throw new Error(
          response.message || "Unable to load rides."
        );
      }

      setRides(response.rides);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchRides();
  }, []);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const filteredRides = rides.filter((ride) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      ride.pickup.toLowerCase().includes(searchText) ||
      ride.destination.toLowerCase().includes(searchText) ||
      ride.rider.name.toLowerCase().includes(searchText) ||
      ride.rider.email.toLowerCase().includes(searchText) ||
      (ride.driver?.name ?? "").toLowerCase().includes(searchText) ||
      ride.id.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "ALL" ||
      ride.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const statusLabel = (status: RideStatus) =>
    status.replace("_", " ");

  const getStatusClass = (status: RideStatus) =>
    status.toLowerCase().replace("_", "-");

  return (
    <div className="admin-rides-page">
      <div className="admin-rides-header">
        <div>
          <button
            className="admin-rides-back"
            onClick={onBack}
          >
            <ArrowLeft size={17} />
            Back to Overview
          </button>

          <span className="admin-rides-eyebrow">
            CABGO / ADMIN / RIDES
          </span>

          <h1>Ride Management</h1>

          <p>
            Monitor and manage all CabGo ride bookings.
          </p>
        </div>

        <button
          className="admin-rides-refresh"
          onClick={() => void fetchRides()}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "admin-rides-spinning" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="admin-rides-summary-grid">
        <article className="admin-rides-summary-card">
          <span className="admin-rides-summary-icon">
            <CarFront size={23} />
          </span>
          <div>
            <span>Total rides</span>
            <strong>{rides.length}</strong>
          </div>
        </article>

        <article className="admin-rides-summary-card">
          <span className="admin-rides-summary-icon requested">
            <CalendarDays size={22} />
          </span>
          <div>
            <span>Requested</span>
            <strong>
              {rides.filter((ride) => ride.status === "REQUESTED").length}
            </strong>
          </div>
        </article>

        <article className="admin-rides-summary-card">
          <span className="admin-rides-summary-icon completed">
            <CarFront size={22} />
          </span>
          <div>
            <span>Completed</span>
            <strong>
              {rides.filter((ride) => ride.status === "COMPLETED").length}
            </strong>
          </div>
        </article>

        <article className="admin-rides-summary-card">
          <span className="admin-rides-summary-icon cancelled">
            <CarFront size={22} />
          </span>
          <div>
            <span>Cancelled</span>
            <strong>
              {rides.filter((ride) => ride.status === "CANCELLED").length}
            </strong>
          </div>
        </article>
      </div>

      <div className="admin-rides-toolbar">
        <div className="admin-rides-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search ride, rider, driver or location..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as "ALL" | RideStatus)
          }
        >
          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {status === "ALL" ? "All statuses" : statusLabel(status)}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="admin-rides-message">
          Loading ride records...
        </div>
      ) : error ? (
        <div className="admin-rides-error">
          {error}
          <button onClick={() => void fetchRides()}>
            Try again
          </button>
        </div>
      ) : (
        <div className="admin-rides-table-wrapper">
          <table className="admin-rides-table">
            <thead>
              <tr>
                <th>Ride</th>
                <th>Route</th>
                <th>Rider</th>
                <th>Driver</th>
                <th>Fare</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Booked</th>
              </tr>
            </thead>

            <tbody>
              {filteredRides.map((ride) => (
                <tr key={ride.id}>
                  <td>
                    <span className="admin-rides-id">
                      #{ride.id.slice(0, 8).toUpperCase()}
                    </span>
                  </td>

                  <td>
                    <div className="admin-rides-route">
                      <span>
                        <MapPin size={14} />
                        {ride.pickup}
                      </span>
                      <span>
                        <MapPin size={14} />
                        {ride.destination}
                      </span>
                    </div>
                  </td>

                  <td>
                    <div className="admin-rides-person">
                      <UserRound size={15} />
                      <span>{ride.rider.name}</span>
                    </div>
                  </td>

                  <td>
                    {ride.driver ? (
                      <div className="admin-rides-person">
                        <UserRound size={15} />
                        <span>{ride.driver.name}</span>
                      </div>
                    ) : (
                      <span className="admin-rides-unassigned">
                        Not assigned
                      </span>
                    )}
                  </td>

                  <td>
                    <span className="admin-rides-fare">
                      <IndianRupee size={14} />
                      {formatCurrency(ride.fare).replace("₹", "")}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`admin-rides-status ${getStatusClass(ride.status)}`}
                    >
                      {statusLabel(ride.status)}
                    </span>
                  </td>

                  <td>
                    {ride.payment ? (
                      <span
                        className={`admin-rides-payment ${ride.payment.status.toLowerCase()}`}
                      >
                        {ride.payment.status}
                      </span>
                    ) : (
                      <span className="admin-rides-unassigned">
                        No payment
                      </span>
                    )}
                  </td>

                  <td>{formatDate(ride.createdAt)}</td>
                </tr>
              ))}

              {filteredRides.length === 0 && (
                <tr>
                  <td colSpan={8} className="admin-rides-empty">
                    No rides found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="admin-rides-footer">
        Showing {filteredRides.length} of {rides.length} rides
      </div>
    </div>
  );
};

export default AdminRides;
