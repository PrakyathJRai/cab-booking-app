import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CarFront,
  LayoutDashboard,
  Clock3,
  LogOut,
  Menu,
  X,
  MapPinned,
  Wallet,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Play,
  Flag,
  BadgeCheck,
  Phone,
} from "lucide-react";

import type { Ride, User } from "../services/api.ts";
import {
  getAvailableRides,
  getMyRides,
  acceptRide,
  startRide,
  completeRide,
} from "../services/api.ts";
import "./DriverDashboard.css";

interface DriverDashboardProps {
  user: User;
  onLogout: () => void;
}

type DriverPage = "Overview" | "Available Rides" | "My Rides";

export default function DriverDashboard({
  user,
  onLogout,
}: DriverDashboardProps) {
  const [activePage, setActivePage] = useState<DriverPage>("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [availableRides, setAvailableRides] = useState<Ride[]>([]);
  const [myRides, setMyRides] = useState<Ride[]>([]);
  const [loadingAvailable, setLoadingAvailable] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [actionRideId, setActionRideId] = useState<string | null>(null);
  const [pageError, setPageError] = useState("");
  const [pageSuccess, setPageSuccess] = useState("");

  const token = () => sessionStorage.getItem("cabgo_token");

  const fetchAvailableRides = useCallback(async () => {
    const authToken = token();
    if (!authToken) {
      setPageError("Your session has expired. Please sign in again.");
      return;
    }

    try {
      setLoadingAvailable(true);
      setPageError("");
      const response = await getAvailableRides(authToken);
      setAvailableRides(response.rides);
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Unable to load available rides."
      );
    } finally {
      setLoadingAvailable(false);
    }
  }, []);

  const fetchMyRides = useCallback(async () => {
    const authToken = token();
    if (!authToken) {
      setPageError("Your session has expired. Please sign in again.");
      return;
    }

    try {
      setLoadingHistory(true);
      setPageError("");
      const response = await getMyRides(authToken);
      setMyRides(response.rides);
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Unable to load your ride history."
      );
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    await Promise.all([fetchAvailableRides(), fetchMyRides()]);
  }, [fetchAvailableRides, fetchMyRides]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  useEffect(() => {
    if (activePage === "Available Rides") void fetchAvailableRides();
    if (activePage === "My Rides") void fetchMyRides();
  }, [activePage, fetchAvailableRides, fetchMyRides]);

  const runRideAction = async (
    rideId: string,
    action: "accept" | "start" | "complete"
  ) => {
    const authToken = token();
    if (!authToken) {
      setPageError("Your session has expired. Please sign in again.");
      return;
    }

    try {
      setActionRideId(rideId);
      setPageError("");
      setPageSuccess("");

      if (action === "accept") await acceptRide(authToken, rideId);
      if (action === "start") await startRide(authToken, rideId);
      if (action === "complete") await completeRide(authToken, rideId);

      const messages = {
        accept: "Ride accepted successfully.",
        start: "Your ride has started.",
        complete: "Ride completed successfully.",
      };
      setPageSuccess(messages[action]);
      await refreshAll();
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Unable to update this ride."
      );
    } finally {
      setActionRideId(null);
    }
  };

  const completedRides = useMemo(
    () => myRides.filter((ride) => ride.status === "COMPLETED"),
    [myRides]
  );
  const activeRides = useMemo(
    () =>
      myRides.filter(
        (ride) => ride.status === "ACCEPTED" || ride.status === "IN_PROGRESS"
      ),
    [myRides]
  );
  const completedFareTotal = useMemo(
    () =>
      completedRides.reduce((total, ride) => total + Number(ride.fare || 0), 0),
    [completedRides]
  );

  const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const statusLabel = (status: string) => status.replaceAll("_", " ");

  const navigation = [
    { label: "Overview" as const, icon: LayoutDashboard },
    { label: "Available Rides" as const, icon: MapPinned },
    { label: "My Rides" as const, icon: Clock3 },
  ];

  const renderRideCard = (ride: Ride, available = false) => {
    const busy = actionRideId === ride.id;
    return (
      <article className="driver-ride-card" key={ride.id}>
        <div className="driver-ride-top">
          <span className="driver-ride-date">
            <Clock3 size={14} /> {formatDate(ride.createdAt)}
          </span>
          <span className={`driver-status ${ride.status.toLowerCase()}`}>
            {statusLabel(ride.status)}
          </span>
        </div>

        <div className="driver-route">
          <div className="driver-route-markers">
            <span className="driver-pickup-dot" />
            <span className="driver-route-line" />
            <span className="driver-destination-dot" />
          </div>
          <div className="driver-route-text">
            <div>
              <span>Pickup location</span>
              <strong>{ride.pickup}</strong>
            </div>
            <div>
              <span>Destination</span>
              <strong>{ride.destination}</strong>
            </div>
          </div>
        </div>

        <div className="driver-ride-meta">
          <div>
            <span>Estimated fare</span>
            <strong>₹{Number(ride.fare).toFixed(2)}</strong>
          </div>
          <div>
            <span>{available ? "Rider" : "Booking ID"}</span>
            <strong>
              {available
                ? ride.rider?.name || "CabGo rider"
                : ride.id.slice(0, 8).toUpperCase()}
            </strong>
          </div>
          {available && ride.rider?.phone && (
            <div>
              <span>Rider contact</span>
              <strong className="driver-contact">
                <Phone size={13} /> {ride.rider.phone}
              </strong>
            </div>
          )}
        </div>

        <div className="driver-ride-actions">
          {available && ride.status === "REQUESTED" && (
            <button
              className="driver-action-button primary"
              disabled={busy || actionRideId !== null}
              onClick={() => void runRideAction(ride.id, "accept")}
            >
              {busy ? <LoaderCircle className="driver-spin" size={16} /> : <CheckCircle2 size={16} />}
              Accept ride
            </button>
          )}

          {!available && ride.status === "ACCEPTED" && (
            <button
              className="driver-action-button primary"
              disabled={busy || actionRideId !== null}
              onClick={() => void runRideAction(ride.id, "start")}
            >
              {busy ? <LoaderCircle className="driver-spin" size={16} /> : <Play size={16} />}
              Start ride
            </button>
          )}

          {!available && ride.status === "IN_PROGRESS" && (
            <button
              className="driver-action-button primary"
              disabled={busy || actionRideId !== null}
              onClick={() => void runRideAction(ride.id, "complete")}
            >
              {busy ? <LoaderCircle className="driver-spin" size={16} /> : <Flag size={16} />}
              Complete ride
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="driver-dashboard">
      <aside className={`driver-sidebar ${menuOpen ? "driver-sidebar-open" : ""}`}>
        <div className="driver-brand">
          <span className="driver-brand-icon"><CarFront size={23} /></span>
          <span>CabGo.</span>
          <button className="driver-sidebar-close" onClick={() => setMenuOpen(false)} aria-label="Close navigation">
            <X size={20} />
          </button>
        </div>

        <div className="driver-menu-label">DRIVER MENU</div>
        <nav className="driver-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                className={`driver-nav-item ${activePage === item.label ? "active" : ""}`}
                onClick={() => {
                  setActivePage(item.label);
                  setMenuOpen(false);
                  setPageError("");
                  setPageSuccess("");
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="driver-sidebar-bottom">
          <div className="driver-safety-card">
            <BadgeCheck size={22} />
            <div><strong>Drive safely</strong><p>Every journey matters.</p></div>
          </div>
          <button className="driver-logout" onClick={onLogout}>
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>

      {menuOpen && (
        <button className="driver-sidebar-overlay" onClick={() => setMenuOpen(false)} aria-label="Close navigation" />
      )}

      <main className="driver-main">
        <header className="driver-topbar">
          <button className="driver-mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open navigation">
            <Menu size={23} />
          </button>
          <div>
            <span className="driver-topbar-label">YOUR DRIVER WORKSPACE</span>
            <h2>{activePage}</h2>
          </div>
          <div className="driver-topbar-user">
            <div className="driver-avatar">{user.name.charAt(0).toUpperCase()}</div>
            <div><strong>{user.name}</strong><span>Driver account</span></div>
          </div>
        </header>

        <section className="driver-content">
          <div className="driver-welcome">
            <div>
              <span className="driver-eyebrow">WELCOME TO YOUR DASHBOARD</span>
              <h1>Hello, {user.name.split(" ")[0]}!</h1>
              <p>Ready to get on the road and earn with CabGo?</p>
            </div>
            <div className="driver-welcome-icon"><CarFront size={58} /></div>
          </div>

          {pageError && <div className="driver-alert error"><AlertCircle size={18} />{pageError}</div>}
          {pageSuccess && <div className="driver-alert success"><CheckCircle2 size={18} />{pageSuccess}</div>}

          {activePage === "Overview" && (
            <>
              <div className="driver-stats-grid">
                <article className="driver-stat-card">
                  <span className="driver-stat-icon"><CarFront size={21} /></span>
                  <div><p>Assigned rides</p><h3>{loadingHistory ? "..." : myRides.length}</h3><small>Your accepted ride requests</small></div>
                </article>
                <article className="driver-stat-card">
                  <span className="driver-stat-icon"><CheckCircle2 size={21} /></span>
                  <div><p>Completed rides</p><h3>{loadingHistory ? "..." : completedRides.length}</h3><small>Successfully completed</small></div>
                </article>
                <article className="driver-stat-card">
                  <span className="driver-stat-icon orange"><Clock3 size={21} /></span>
                  <div><p>Active rides</p><h3>{loadingHistory ? "..." : activeRides.length}</h3><small>Accepted or in progress</small></div>
                </article>
                <article className="driver-stat-card">
                  <span className="driver-stat-icon orange"><Wallet size={21} /></span>
                  <div><p>Completed ride value</p><h3>{loadingHistory ? "..." : `₹${completedFareTotal.toLocaleString("en-IN")}`}</h3><small>Fare total, not verified earnings</small></div>
                </article>
              </div>

              <div className="driver-section-heading">
                <div><span className="driver-eyebrow">NEW OPPORTUNITIES</span><h2>Available ride requests</h2><p>Requests waiting for a driver.</p></div>
                <button className="driver-refresh" onClick={fetchAvailableRides} disabled={loadingAvailable}>
                  {loadingAvailable ? <LoaderCircle size={15} className="driver-spin" /> : <RefreshCw size={15} />} Refresh
                </button>
              </div>
              {loadingAvailable ? (
                <div className="driver-empty"><LoaderCircle size={25} className="driver-spin" /><p>Loading available rides...</p></div>
              ) : availableRides.length === 0 ? (
                <div className="driver-empty"><MapPinned size={30} /><h3>No available rides right now</h3><p>New ride requests will appear here.</p></div>
              ) : (
                <div className="driver-rides-grid">{availableRides.slice(0, 3).map((ride) => renderRideCard(ride, true))}</div>
              )}
            </>
          )}

          {activePage === "Available Rides" && (
            <>
              <div className="driver-section-heading">
                <div><span className="driver-eyebrow">FIND YOUR NEXT TRIP</span><h2>Available rides</h2><p>Accept a request to add it to your assigned rides.</p></div>
                <button className="driver-refresh" onClick={fetchAvailableRides} disabled={loadingAvailable}>
                  {loadingAvailable ? <LoaderCircle size={15} className="driver-spin" /> : <RefreshCw size={15} />} Refresh
                </button>
              </div>
              {loadingAvailable ? <div className="driver-empty"><LoaderCircle size={25} className="driver-spin" /><p>Loading rides...</p></div> :
                availableRides.length === 0 ? <div className="driver-empty"><MapPinned size={30} /><h3>No available rides</h3><p>Please check again shortly.</p></div> :
                <div className="driver-rides-grid">{availableRides.map((ride) => renderRideCard(ride, true))}</div>}
            </>
          )}

          {activePage === "My Rides" && (
            <>
              <div className="driver-section-heading">
                <div><span className="driver-eyebrow">YOUR TRIP HISTORY</span><h2>My assigned rides</h2><p>Manage accepted rides and review completed trips.</p></div>
                <button className="driver-refresh" onClick={fetchMyRides} disabled={loadingHistory}>
                  {loadingHistory ? <LoaderCircle size={15} className="driver-spin" /> : <RefreshCw size={15} />} Refresh
                </button>
              </div>
              {loadingHistory ? <div className="driver-empty"><LoaderCircle size={25} className="driver-spin" /><p>Loading your rides...</p></div> :
                myRides.length === 0 ? <div className="driver-empty"><Clock3 size={30} /><h3>No assigned rides yet</h3><p>Accept an available request to see it here.</p></div> :
                <div className="driver-rides-grid">{myRides.map((ride) => renderRideCard(ride))}</div>}
            </>
          )}

          <footer className="driver-footer">CabGo · Drive safely, travel confidently.</footer>
        </section>
      </main>
    </div>
  );
}
