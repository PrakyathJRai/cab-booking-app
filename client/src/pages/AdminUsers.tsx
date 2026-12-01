
import { useEffect, useState } from "react";
import {
  Search,
  Users,
  UserRound,
  CarFront,
  ShieldCheck,
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Power,
  LoaderCircle,
} from "lucide-react";

import {
  getAllUsers,
  updateUserStatus,
  type AdminUser,
} from "../services/api";

import "./AdminUsers.css";

interface AdminUsersProps {
  onBack: () => void;
}

const AdminUsers = ({ onBack }: AdminUsersProps) => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("cabgo_token");

      if (!token) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const response = await getAllUsers(token);

      if (!response.success) {
        throw new Error(response.message || "Unable to load users.");
      }

      setUsers(response.users);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchUsers();
  }, []);

  const handleUserStatusChange = async (user: AdminUser) => {
    if (user.role === "ADMIN") {
      return;
    }

    const nextStatus = !user.isActive;

    const confirmed = window.confirm(
      nextStatus
        ? `Are you sure you want to activate ${user.name}'s account?`
        : `Are you sure you want to deactivate ${user.name}'s account?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setUpdatingUserId(user.id);
      setActionError("");
      setActionSuccess("");

      const token = sessionStorage.getItem("cabgo_token");

      if (!token) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const response = await updateUserStatus(
        token,
        user.id,
        nextStatus
      );

      if (!response.success) {
        throw new Error(response.message || "Unable to update account.");
      }

      setUsers((currentUsers) =>
        currentUsers.map((currentUser) =>
          currentUser.id === user.id
            ? { ...currentUser, ...response.user }
            : currentUser
        )
      );

      setActionSuccess(response.message);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Unable to update user account."
      );
    } finally {
      setUpdatingUserId(null);
    }
  };

  const filteredUsers = users.filter((user) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      user.name.toLowerCase().includes(searchText) ||
      user.email.toLowerCase().includes(searchText) ||
      (user.phone ?? "").toLowerCase().includes(searchText);

    const matchesRole =
      roleFilter === "ALL" || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const getRoleIcon = (role: AdminUser["role"]) => {
    if (role === "DRIVER") return <CarFront size={16} />;
    if (role === "ADMIN") return <ShieldCheck size={16} />;
    return <UserRound size={16} />;
  };

  const activeUsers = users.filter((user) => user.isActive).length;
  const inactiveUsers = users.filter((user) => !user.isActive).length;

  return (
    <div className="admin-users-page">
      <div className="admin-users-header">
        <div>
          <button className="admin-users-back" onClick={onBack}>
            <ArrowLeft size={17} />
            Back to Overview
          </button>

          <span className="admin-users-eyebrow">
            CABGO / ADMIN / USERS
          </span>

          <h1>User Management</h1>

          <p>Manage and monitor registered CabGo accounts.</p>
        </div>

        <button
          className="admin-users-refresh"
          onClick={fetchUsers}
          disabled={loading || updatingUserId !== null}
        >
          <RefreshCw
            size={17}
            className={loading ? "admin-users-spinning" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="admin-users-summary">
        <div className="admin-users-summary-icon">
          <Users size={24} />
        </div>

        <div>
          <span>Total registered users</span>
          <strong>{users.length}</strong>
        </div>
      </div>

      <div className="admin-users-status-summary">
        <div className="admin-users-status-card">
          <span className="admin-users-status-dot active" />
          <div>
            <span>Active accounts</span>
            <strong>{activeUsers}</strong>
          </div>
        </div>

        <div className="admin-users-status-card">
          <span className="admin-users-status-dot inactive" />
          <div>
            <span>Deactivated accounts</span>
            <strong>{inactiveUsers}</strong>
          </div>
        </div>
      </div>

      <div className="admin-users-toolbar">
        <div className="admin-users-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={roleFilter}
          onChange={(event) => setRoleFilter(event.target.value)}
        >
          <option value="ALL">All roles</option>
          <option value="RIDER">Riders</option>
          <option value="DRIVER">Drivers</option>
          <option value="ADMIN">Admins</option>
        </select>
      </div>

      {actionSuccess && (
        <div className="admin-users-notice success" role="status">
          <CheckCircle2 size={18} />
          {actionSuccess}
        </div>
      )}

      {actionError && (
        <div className="admin-users-notice error" role="alert">
          <XCircle size={18} />
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="admin-users-message">
          <LoaderCircle size={20} className="admin-users-spinning" />
          Loading registered users...
        </div>
      ) : error ? (
        <div className="admin-users-error">
          {error}
          <button onClick={fetchUsers}>Try again</button>
        </div>
      ) : (
        <div className="admin-users-table-wrapper">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Account Status</th>
                <th>Joined</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((user) => {
                const isUpdating = updatingUserId === user.id;

                return (
                  <tr
                    key={user.id}
                    className={!user.isActive ? "admin-users-row-inactive" : ""}
                  >
                    <td>
                      <div className="admin-users-name">
                        <span className="admin-users-avatar">
                          {user.name.charAt(0).toUpperCase()}
                        </span>
                        <strong>{user.name}</strong>
                      </div>
                    </td>

                    <td>{user.email}</td>
                    <td>{user.phone || "Not provided"}</td>

                    <td>
                      <span
                        className={`admin-users-role ${user.role.toLowerCase()}`}
                      >
                        {getRoleIcon(user.role)}
                        {user.role}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-users-account-status ${
                          user.isActive ? "active" : "inactive"
                        }`}
                      >
                        {user.isActive ? (
                          <CheckCircle2 size={15} />
                        ) : (
                          <XCircle size={15} />
                        )}
                        {user.isActive ? "Active" : "Deactivated"}
                      </span>
                    </td>

                    <td>
                      {new Date(user.createdAt).toLocaleDateString("en-IN")}
                    </td>

                    <td>
                      {user.role === "ADMIN" ? (
                        <span className="admin-users-protected">
                          <ShieldCheck size={15} />
                          Protected
                        </span>
                      ) : (
                        <button
                          className={`admin-users-action ${
                            user.isActive ? "deactivate" : "activate"
                          }`}
                          onClick={() => void handleUserStatusChange(user)}
                          disabled={isUpdating || updatingUserId !== null}
                        >
                          {isUpdating ? (
                            <LoaderCircle
                              size={15}
                              className="admin-users-spinning"
                            />
                          ) : (
                            <Power size={15} />
                          )}

                          {isUpdating
                            ? "Updating..."
                            : user.isActive
                              ? "Deactivate"
                              : "Activate"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}

              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={7} className="admin-users-empty">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="admin-users-footer">
        Showing {filteredUsers.length} of {users.length} registered users
      </div>
    </div>
  );
};

export default AdminUsers;
