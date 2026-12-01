import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  RefreshCw,
  Search,
  CreditCard,
  Wallet,
  Clock,
  AlertCircle,
  CheckCircle2,
  MapPin,
  UserRound,
  Receipt,
} from "lucide-react";

import {
  getAllAdminPayments,
  type AdminPayment,
  type PaymentStatus,
} from "../services/api";

import "./AdminPayments.css";

interface AdminPaymentsProps {
  onBack: () => void;
}

type PaymentFilter = "ALL" | PaymentStatus;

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

const AdminPayments = ({ onBack }: AdminPaymentsProps) => {
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<PaymentFilter>("ALL");

  const fetchPayments = useCallback(async () => {
    const token = sessionStorage.getItem("cabgo_token");

    if (!token) {
      setError("Admin session not found. Please log in again.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getAllAdminPayments(token);

      if (!response.success) {
        throw new Error(response.message || "Unable to load payments.");
      }

      setPayments(response.payments || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading payments."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPayments();
  }, [fetchPayments]);

  const summary = useMemo(() => {
    const paid = payments.filter((p) => p.status === "PAID");
    const pending = payments.filter((p) => p.status === "PENDING");
    const failed = payments.filter((p) => p.status === "FAILED");

    return {
      total: payments.length,
      paid: paid.length,
      pending: pending.length,
      failed: failed.length,
      revenue: paid.reduce((total, payment) => total + payment.amount, 0),
    };
  }, [payments]);

  const filteredPayments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesFilter =
        filter === "ALL" || payment.status === filter;

      const matchesSearch =
        !query ||
        payment.id.toLowerCase().includes(query) ||
        payment.ride.id.toLowerCase().includes(query) ||
        payment.ride.pickup.toLowerCase().includes(query) ||
        payment.ride.destination.toLowerCase().includes(query) ||
        payment.ride.rider.name.toLowerCase().includes(query) ||
        payment.ride.rider.email.toLowerCase().includes(query) ||
        (payment.ride.driver?.name || "").toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [payments, search, filter]);

  const getStatusIcon = (status: PaymentStatus) => {
    switch (status) {
      case "PAID":
        return <CheckCircle2 size={14} />;
      case "PENDING":
        return <Clock size={14} />;
      case "FAILED":
        return <AlertCircle size={14} />;
      default:
        return <Receipt size={14} />;
    }
  };

  return (
    <div className="admin-payments-page">
      <div className="admin-payments-header">
        <div>
          <div className="admin-payments-breadcrumb">
            CABGO / ADMIN / PAYMENTS
          </div>

          <h1>Payment Management</h1>

          <p>Monitor and manage all CabGo payment records.</p>
        </div>

        <button
          className="admin-payments-refresh"
          onClick={() => void fetchPayments()}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? "spinning" : ""} />
          Refresh
        </button>
      </div>

      <button className="admin-payments-back" onClick={onBack}>
        <ArrowLeft size={15} />
        Back to Overview
      </button>

      <div className="admin-payments-summary">
        <div className="admin-payment-card">
          <div className="admin-payment-icon total">
            <CreditCard size={21} />
          </div>
          <div>
            <span>Total payments</span>
            <strong>{summary.total}</strong>
          </div>
        </div>

        <div className="admin-payment-card">
          <div className="admin-payment-icon paid">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Paid payments</span>
            <strong>{summary.paid}</strong>
          </div>
        </div>

        <div className="admin-payment-card">
          <div className="admin-payment-icon pending">
            <Clock size={21} />
          </div>
          <div>
            <span>Pending payments</span>
            <strong>{summary.pending}</strong>
          </div>
        </div>

        <div className="admin-payment-card">
          <div className="admin-payment-icon failed">
            <AlertCircle size={21} />
          </div>
          <div>
            <span>Failed payments</span>
            <strong>{summary.failed}</strong>
          </div>
        </div>
      </div>

      <div className="admin-payment-revenue">
        <div className="admin-payment-revenue-icon">
          <Wallet size={23} />
        </div>
        <div>
          <span>Total collected revenue</span>
          <strong>{formatCurrency(summary.revenue)}</strong>
          <small>Based on payments marked as PAID</small>
        </div>
      </div>

      <div className="admin-payments-toolbar">
        <div className="admin-payments-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search payment, rider, driver or location..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={filter}
          onChange={(event) =>
            setFilter(event.target.value as PaymentFilter)
          }
          aria-label="Filter payment status"
        >
          <option value="ALL">All statuses</option>
          <option value="PAID">Paid</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </select>
      </div>

      {error && (
        <div className="admin-payments-error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={() => void fetchPayments()}>Retry</button>
        </div>
      )}

      <div className="admin-payments-table-wrapper">
        <table className="admin-payments-table">
          <thead>
            <tr>
              <th>PAYMENT</th>
              <th>RIDE ROUTE</th>
              <th>RIDER</th>
              <th>DRIVER</th>
              <th>AMOUNT</th>
              <th>METHOD</th>
              <th>STATUS</th>
              <th>DATE</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="admin-payments-message">
                  Loading payment records...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={8} className="admin-payments-message">
                  Unable to load payment records.
                </td>
              </tr>
            ) : filteredPayments.length === 0 ? (
              <tr>
                <td colSpan={8} className="admin-payments-message">
                  No payment records found.
                </td>
              </tr>
            ) : (
              filteredPayments.map((payment: AdminPayment) => (
                <tr key={payment.id}>
                  <td>
                    <div className="admin-payment-id">
                      #{payment.id.slice(0, 8).toUpperCase()}
                    </div>
                    <small>
                      Ride #{payment.ride.id.slice(0, 8).toUpperCase()}
                    </small>
                  </td>

                  <td>
                    <div className="admin-payment-route">
                      <span>
                        <MapPin size={13} className="pickup-icon" />
                        {payment.ride.pickup}
                      </span>
                      <span>
                        <MapPin size={13} className="destination-icon" />
                        {payment.ride.destination}
                      </span>
                    </div>
                  </td>

                  <td>
                    <div className="admin-payment-person">
                      <UserRound size={15} />
                      {payment.ride.rider.name}
                    </div>
                    <small>{payment.ride.rider.email}</small>
                  </td>

                  <td>
                    {payment.ride.driver ? (
                      <>
                        <div className="admin-payment-person">
                          <UserRound size={15} />
                          {payment.ride.driver.name}
                        </div>
                        <small>{payment.ride.driver.email}</small>
                      </>
                    ) : (
                      <span className="admin-payment-unassigned">
                        Not assigned
                      </span>
                    )}
                  </td>

                  <td className="admin-payment-amount">
                    {formatCurrency(payment.amount)}
                  </td>

                  <td>
                    <span className="admin-payment-method">
                      {payment.method || "N/A"}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`admin-payment-status ${payment.status.toLowerCase()}`}
                    >
                      {getStatusIcon(payment.status)}
                      {payment.status}
                    </span>
                  </td>

                  <td>{formatDate(payment.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!loading && !error && (
        <div className="admin-payments-footer">
          Showing {filteredPayments.length} of {payments.length} payments
        </div>
      )}
    </div>
  );
};

export default AdminPayments;