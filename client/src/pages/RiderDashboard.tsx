
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  CarFront,
  LayoutDashboard,
  MapPin,
  Clock3,
  UserRound,
  Settings,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  MapPinned,
  Wallet,
  ShieldCheck,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Mail,
  Phone,
  BadgeCheck,
} from "lucide-react";

import type { User, Ride, RiderStats } from "../services/api.ts";

import {
  createRide,
  getMyRides,
  cancelRide,
  getCurrentUser,
  updateProfile,
  getRiderStats,
  createPayment,
  updatePaymentStatus,
} from "../services/api.ts";

import "./RiderDashboard.css";

interface RiderDashboardProps {
  user: User;
  onLogout: () => void;
}

export default function RiderDashboard({
  user,
  onLogout,
}: RiderDashboardProps) {
  const [activePage, setActivePage] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);

  // Booking states
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");
  const [booking, setBooking] = useState<Ride | null>(null);

  // Ride history states
  const [rides, setRides] = useState<Ride[]>([]);
  const [ridesLoading, setRidesLoading] = useState(false);
  const [ridesError, setRidesError] = useState("");

  // Cancellation states
  const [cancellingRideId, setCancellingRideId] =
    useState<string | null>(null);

  const [cancelError, setCancelError] = useState("");
  const [cancelSuccess, setCancelSuccess] = useState("");

  // Profile states
  const [profileUser, setProfileUser] = useState<User>(user);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editPhone, setEditPhone] = useState(user.phone ?? "");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaveError, setProfileSaveError] = useState("");
  const [profileSaveSuccess, setProfileSaveSuccess] = useState("");

  // Rider dashboard statistics
  const [riderStats, setRiderStats] = useState<RiderStats>({
    totalRides: 0,
    completedRides: 0,
    cancelledRides: 0,
    totalSpent: 0,
  });
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState("");

  // Payment states
  const [paymentBusyRideId, setPaymentBusyRideId] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState("");
  const [paymentSuccess, setPaymentSuccess] = useState("");

  const navigation = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "Book a Ride", icon: MapPinned },
    { label: "My Rides", icon: Clock3 },
    { label: "Profile", icon: UserRound },
    { label: "Settings", icon: Settings },
  ];

  // Fetch ride history
  const fetchMyRides = useCallback(async () => {
    const token = sessionStorage.getItem("cabgo_token");

    if (!token) {
      setRidesError("Your session has expired. Please sign in again.");
      return;
    }

    try {
      setRidesLoading(true);
      setRidesError("");

      const response = await getMyRides(token);

      setRides(response.rides);
    } catch (err) {
      setRidesError(
        err instanceof Error
          ? err.message
          : "Unable to load your ride history."
      );
    } finally {
      setRidesLoading(false);
    }
  }, []);

  // Fetch statistics for the authenticated rider
  const fetchRiderStats = useCallback(async () => {
    const token = sessionStorage.getItem("cabgo_token");

    if (!token) {
      setStatsError("Your session has expired. Please sign in again.");
      return;
    }

    try {
      setStatsLoading(true);
      setStatsError("");

      const response = await getRiderStats(token);
      setRiderStats(response.stats);
    } catch (err) {
      setStatsError(
        err instanceof Error
          ? err.message
          : "Unable to load your dashboard statistics."
      );
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Fetch the authenticated user's profile from the backend
  const fetchProfile = useCallback(async () => {
    const token = sessionStorage.getItem("cabgo_token");

    if (!token) {
      setProfileError("Your session has expired. Please sign in again.");
      return;
    }

    try {
      setProfileLoading(true);
      setProfileError("");

      const response = await getCurrentUser(token);
      setProfileUser(response.user);
      setEditName(response.user.name);
      setEditPhone(response.user.phone ?? "");
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : "Unable to load your profile."
      );
    } finally {
      setProfileLoading(false);
    }
  }, []);

  const handleUpdateProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileSaveError("");
    setProfileSaveSuccess("");

    const name = editName.trim();
    const phone = editPhone.trim();

    if (name.length < 2 || name.length > 100) {
      setProfileSaveError("Name must be between 2 and 100 characters.");
      return;
    }

    if (phone && !/^\+?[0-9\s()-]{7,20}$/.test(phone)) {
      setProfileSaveError("Please enter a valid phone number.");
      return;
    }

    const token = sessionStorage.getItem("cabgo_token");
    if (!token) {
      setProfileSaveError("Your session has expired. Please sign in again.");
      return;
    }

    try {
      setProfileSaving(true);
      const response = await updateProfile(token, {
        name,
        phone: phone || null,
      });

      setProfileUser(response.user);
      setEditName(response.user.name);
      setEditPhone(response.user.phone ?? "");
      sessionStorage.setItem("cabgo_user", JSON.stringify(response.user));
      setIsEditingProfile(false);
      setProfileSaveSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setProfileSaveError(
        err instanceof Error ? err.message : "Unable to update your profile."
      );
    } finally {
      setProfileSaving(false);
    }
  };

  const handleCancelProfileEdit = () => {
    setEditName(profileUser.name);
    setEditPhone(profileUser.phone ?? "");
    setProfileSaveError("");
    setProfileSaveSuccess("");
    setIsEditingProfile(false);
  };

  // Load statistics when the Overview page opens
  useEffect(() => {
    if (activePage === "Overview") {
      fetchRiderStats();
    }
  }, [activePage, fetchRiderStats]);

  // Load rides when My Rides opens
  useEffect(() => {
    if (activePage === "My Rides") {
      fetchMyRides();
    }
  }, [activePage, fetchMyRides]);

  // Load profile when Profile page opens
  useEffect(() => {
    if (activePage === "Profile") {
      fetchProfile();
    }
  }, [activePage, fetchProfile]);

  // Create a ride
  const handleBooking = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setBookingError("");
    setBookingSuccess("");
    setBooking(null);

    if (!pickup.trim() || !destination.trim()) {
      setBookingError(
        "Please enter both pickup and destination locations."
      );
      return;
    }

    if (
      pickup.trim().toLowerCase() ===
      destination.trim().toLowerCase()
    ) {
      setBookingError(
        "Pickup and destination cannot be the same."
      );
      return;
    }

    const token = sessionStorage.getItem("cabgo_token");

    if (!token) {
      setBookingError(
        "Your session has expired. Please sign in again."
      );
      return;
    }

    try {
      setBookingLoading(true);

      const response = await createRide(
        token,
        pickup.trim(),
        destination.trim()
      );

      setBooking(response.ride);

      setBookingSuccess(
        "Your ride request has been created successfully!"
      );

      setPickup("");
      setDestination("");

      // Refresh ride history and dashboard statistics after booking
      await fetchMyRides();
      await fetchRiderStats();
    } catch (err) {
      setBookingError(
        err instanceof Error
          ? err.message
          : "Unable to book your ride. Please try again."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  // Create a pending payment for a completed ride.
  const handleCreatePayment = async (rideId: string) => {
    const token = sessionStorage.getItem("cabgo_token");
    if (!token) {
      setPaymentError("Your session has expired. Please sign in again.");
      return;
    }

    try {
      setPaymentBusyRideId(rideId);
      setPaymentError("");
      setPaymentSuccess("");
      const response = await createPayment(token, rideId);
      setRides((current) =>
        current.map((ride) =>
          ride.id === rideId ? { ...ride, payment: response.payment } : ride
        )
      );
      setPaymentSuccess("Payment record created. Choose a test result below.");
    } catch (err) {
      setPaymentError(
        err instanceof Error ? err.message : "Unable to start payment."
      );
    } finally {
      setPaymentBusyRideId(null);
    }
  };

  // Simulate the payment result. This does not charge or collect real money.
  const handlePaymentStatus = async (
    rideId: string,
    paymentId: string,
    status: "PAID" | "FAILED"
  ) => {
    const token = sessionStorage.getItem("cabgo_token");
    if (!token) {
      setPaymentError("Your session has expired. Please sign in again.");
      return;
    }

    try {
      setPaymentBusyRideId(rideId);
      setPaymentError("");
      setPaymentSuccess("");
      const response = await updatePaymentStatus(token, paymentId, status);
      setRides((current) =>
        current.map((ride) =>
          ride.id === rideId ? { ...ride, payment: response.payment } : ride
        )
      );
      setPaymentSuccess(
        status === "PAID"
          ? "Payment marked as paid successfully (simulation)."
          : "Payment marked as failed (simulation)."
      );
      await fetchRiderStats();
    } catch (err) {
      setPaymentError(
        err instanceof Error ? err.message : "Unable to update payment status."
      );
    } finally {
      setPaymentBusyRideId(null);
    }
  };

  // Cancel a ride
  const handleCancelRide = async (rideId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this ride?"
    );

    if (!confirmed) return;

    const token = sessionStorage.getItem("cabgo_token");

    if (!token) {
      setCancelError(
        "Your session has expired. Please sign in again."
      );
      return;
    }

    try {
      setCancellingRideId(rideId);
      setCancelError("");
      setCancelSuccess("");

      await cancelRide(token, rideId);

      setCancelSuccess(
        "Your ride has been cancelled successfully."
      );

      // Reload history and statistics to show updated status
      await fetchMyRides();
      await fetchRiderStats();
    } catch (err) {
      setCancelError(
        err instanceof Error
          ? err.message
          : "Unable to cancel this ride. Please try again."
      );
    } finally {
      setCancellingRideId(null);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const renderRideStatus = (status: string) => {
    return status.replace(/_/g, " ");
  };

  return (
    <div className="rider-dashboard">

      {/* SIDEBAR */}
      <aside
        className={`rider-sidebar ${
          menuOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="rider-brand">
          <span className="rider-brand-icon">
            <CarFront size={23} />
          </span>

          <span>CabGo.</span>

          <button
            className="sidebar-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-section-label">MENU</div>

        <nav className="rider-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`nav-item ${
                  activePage === item.label ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(item.label);
                  setMenuOpen(false);

                  setBookingError("");
                  setBookingSuccess("");
                  setCancelError("");
                  setCancelSuccess("");
                  setPaymentError("");
                  setPaymentSuccess("");
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <ShieldCheck size={22} />

            <div>
              <strong>Travel safely</strong>
              <p>Your journey matters to us.</p>
            </div>
          </div>

          <button className="logout-button" onClick={onLogout}>
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      {menuOpen && (
        <button
          className="sidebar-overlay"
          onClick={() => setMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}

      {/* MAIN CONTENT */}
      <main className="rider-main">
        <header className="rider-topbar">
          <button
            className="mobile-menu-button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={23} />
          </button>

          <div>
            <span className="topbar-label">
              YOUR PERSONAL SPACE
            </span>

            <h2>{activePage}</h2>
          </div>

          <div className="topbar-user">
            <div className="user-avatar">
              {profileUser.name.charAt(0).toUpperCase()}
            </div>

            <div className="topbar-user-info">
              <strong>{profileUser.name}</strong>
              <span>Rider account</span>
            </div>
          </div>
        </header>

        <section className="rider-content">

          {/* WELCOME */}
          <div className="welcome-section">
            <div>
              <span className="welcome-eyebrow">
                WELCOME BACK
              </span>

              <h1>
                Hello, {profileUser.name.split(" ")[0]}!
              </h1>

              <p>Where would you like to go today?</p>
            </div>

            <div className="welcome-decoration">
              <CarFront size={65} strokeWidth={1.2} />
            </div>
          </div>

          {/* OVERVIEW */}
          {activePage === "Overview" && (
            <>
              <div className="rider-stats">
                <article className="stat-card">
                  <span className="stat-icon green">
                    <CarFront size={21} />
                  </span>
                  <div>
                    <p>Total rides</p>
                    <h3>{statsLoading ? "..." : riderStats.totalRides}</h3>
                    <span>All your ride requests</span>
                  </div>
                </article>

                <article className="stat-card">
                  <span className="stat-icon green">
                    <CheckCircle2 size={21} />
                  </span>
                  <div>
                    <p>Completed rides</p>
                    <h3>{statsLoading ? "..." : riderStats.completedRides}</h3>
                    <span>Successfully completed</span>
                  </div>
                </article>

                <article className="stat-card">
                  <span className="stat-icon orange">
                    <X size={21} />
                  </span>
                  <div>
                    <p>Cancelled rides</p>
                    <h3>{statsLoading ? "..." : riderStats.cancelledRides}</h3>
                    <span>Cancelled bookings</span>
                  </div>
                </article>

                <article className="stat-card">
                  <span className="stat-icon orange">
                    <Wallet size={21} />
                  </span>
                  <div>
                    <p>Total spent</p>
                    <h3>
                      {statsLoading
                        ? "..."
                        : `₹${Number(riderStats.totalSpent).toLocaleString("en-IN")}`}
                    </h3>
                    <span>Successful paid payments</span>
                  </div>
                </article>

                <article className="stat-card">
                  <span className="stat-icon blue">
                    <MapPin size={21} />
                  </span>
                  <div>
                    <p>Account type</p>
                    <h3>Rider</h3>
                    <span>CabGo passenger account</span>
                  </div>
                </article>
              </div>

              {statsError && (
                <div className="booking-alert error-alert" role="alert">
                  <AlertCircle size={18} />
                  {statsError}
                  <button
                    type="button"
                    className="text-link"
                    onClick={fetchRiderStats}
                    disabled={statsLoading}
                  >
                    Retry
                  </button>
                </div>
              )}

              <div className="dashboard-grid">
                <section className="quick-book-card">
                  <div className="section-heading">
                    <div>
                      <span className="card-eyebrow">
                        GET MOVING
                      </span>

                      <h2>Book your next ride</h2>

                      <p>
                        Your next journey is just a few steps away.
                      </p>
                    </div>

                    <span className="book-icon">
                      <MapPinned size={25} />
                    </span>
                  </div>

                  <div className="route-preview">
                    <div className="route-dot pickup-dot" />
                    <div className="route-line" />
                    <div className="route-dot destination-dot" />

                    <div className="route-labels">
                      <span>Pickup location</span>
                      <span>Destination</span>
                    </div>
                  </div>

                  <button
                    className="primary-book-button"
                    onClick={() => setActivePage("Book a Ride")}
                  >
                    Book a ride
                    <ArrowUpRight size={18} />
                  </button>
                </section>

                <section className="recent-rides-card">
                  <div className="section-heading">
                    <div>
                      <span className="card-eyebrow">
                        YOUR ACTIVITY
                      </span>

                      <h2>Recent rides</h2>
                    </div>

                    <button
                      className="text-link"
                      onClick={() => setActivePage("My Rides")}
                    >
                      View all
                      <ArrowUpRight size={16} />
                    </button>
                  </div>

                  <div className="empty-rides">
                    <span>
                      <Clock3 size={27} />
                    </span>

                    <strong>Your ride activity</strong>

                    <p>
                      View your bookings and their latest status
                      in My Rides.
                    </p>
                  </div>
                </section>
              </div>

              <section className="safety-banner">
                <div className="safety-icon">
                  <ShieldCheck size={26} />
                </div>

                <div>
                  <strong>Your safety comes first.</strong>

                  <p>
                    Enjoy a comfortable and reliable journey with CabGo.
                  </p>
                </div>
              </section>
            </>
          )}

          {/* BOOK A RIDE */}
          {activePage === "Book a Ride" && (
            <section className="ride-booking-panel">
              <div className="booking-panel-heading">
                <span className="card-eyebrow">
                  PLAN YOUR JOURNEY
                </span>

                <h2>Book your ride</h2>

                <p>
                  Enter your pickup and destination details.
                </p>
              </div>

              <form
                onSubmit={handleBooking}
                className="ride-booking-form"
              >
                <div className="ride-input-group">
                  <label htmlFor="ride-pickup">
                    Pickup location
                  </label>

                  <div className="ride-input-wrapper">
                    <MapPin size={19} />

                    <input
                      id="ride-pickup"
                      type="text"
                      placeholder="Enter pickup location"
                      value={pickup}
                      onChange={(event) =>
                        setPickup(event.target.value)
                      }
                      disabled={bookingLoading}
                      required
                    />
                  </div>
                </div>

                <div className="ride-input-group">
                  <label htmlFor="ride-destination">
                    Destination
                  </label>

                  <div className="ride-input-wrapper">
                    <MapPinned size={19} />

                    <input
                      id="ride-destination"
                      type="text"
                      placeholder="Enter destination"
                      value={destination}
                      onChange={(event) =>
                        setDestination(event.target.value)
                      }
                      disabled={bookingLoading}
                      required
                    />
                  </div>
                </div>

                {bookingError && (
                  <div
                    className="booking-alert error-alert"
                    role="alert"
                  >
                    <AlertCircle size={18} />
                    {bookingError}
                  </div>
                )}

                {bookingSuccess && (
                  <div
                    className="booking-alert success-alert"
                    role="status"
                  >
                    <CheckCircle2 size={18} />
                    {bookingSuccess}
                  </div>
                )}

                <button
                  className="primary-book-button submit-ride-button"
                  type="submit"
                  disabled={bookingLoading}
                >
                  {bookingLoading ? (
                    <>
                      <LoaderCircle
                        size={18}
                        className="booking-spinner"
                      />
                      Booking your ride...
                    </>
                  ) : (
                    <>
                      Confirm booking
                      <ArrowUpRight size={18} />
                    </>
                  )}
                </button>
              </form>

              {booking && (
                <div className="booking-confirmation">
                  <div className="confirmation-heading">
                    <CheckCircle2 size={23} />
                    <strong>Ride request confirmed</strong>
                  </div>

                  <div className="confirmation-details">
                    <p>
                      <span>Pickup</span>
                      <strong>{booking.pickup}</strong>
                    </p>

                    <p>
                      <span>Destination</span>
                      <strong>{booking.destination}</strong>
                    </p>

                    <p>
                      <span>Estimated fare</span>
                      <strong>₹{booking.fare}</strong>
                    </p>

                    <p>
                      <span>Ride status</span>
                      <strong className="ride-status-badge">
                        {renderRideStatus(booking.status)}
                      </strong>
                    </p>

                    <p>
                      <span>Booking ID</span>
                      <strong className="booking-id">
                        {booking.id}
                      </strong>
                    </p>
                  </div>

                  <p className="confirmation-note">
                    Your request has been saved. A driver can accept
                    it from the driver dashboard.
                  </p>

                  <button
                    className="text-link"
                    onClick={() => setActivePage("My Rides")}
                  >
                    View my rides
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              )}
            </section>
          )}

          {/* MY RIDES */}
          {activePage === "My Rides" && (
            <section className="my-rides-section">
              <div className="my-rides-heading">
                <div>
                  <span className="card-eyebrow">
                    YOUR JOURNEY HISTORY
                  </span>

                  <h2>My Rides</h2>

                  <p>
                    View and manage all your CabGo bookings.
                  </p>
                </div>

                <button
                  className="refresh-rides-button"
                  onClick={fetchMyRides}
                  disabled={ridesLoading}
                >
                  {ridesLoading ? (
                    <LoaderCircle
                      size={15}
                      className="booking-spinner"
                    />
                  ) : (
                    <RefreshCw size={15} />
                  )}
                  Refresh
                </button>
              </div>

              {cancelError && (
                <div
                  className="booking-alert error-alert"
                  role="alert"
                >
                  <AlertCircle size={18} />
                  {cancelError}
                </div>
              )}

              {cancelSuccess && (
                <div
                  className="booking-alert success-alert"
                  role="status"
                >
                  <CheckCircle2 size={18} />
                  {cancelSuccess}
                </div>
              )}

              {paymentError && (
                <div className="booking-alert error-alert" role="alert">
                  <AlertCircle size={18} />
                  {paymentError}
                </div>
              )}

              {paymentSuccess && (
                <div className="booking-alert success-alert" role="status">
                  <CheckCircle2 size={18} />
                  {paymentSuccess}
                </div>
              )}

              {ridesLoading && (
                <div className="rides-message">
                  <LoaderCircle
                    className="booking-spinner"
                    size={25}
                  />

                  <p>Loading your rides...</p>
                </div>
              )}

              {!ridesLoading && ridesError && (
                <div
                  className="booking-alert error-alert"
                  role="alert"
                >
                  <AlertCircle size={18} />
                  {ridesError}
                </div>
              )}

              {!ridesLoading &&
                !ridesError &&
                rides.length === 0 && (
                  <div className="rides-empty-state">
                    <Clock3 size={38} />

                    <h3>No rides found</h3>

                    <p>
                      Your bookings will appear here once you book
                      a ride.
                    </p>

                    <button
                      className="primary-book-button"
                      onClick={() => setActivePage("Book a Ride")}
                    >
                      Book your first ride
                    </button>
                  </div>
                )}

              {!ridesLoading &&
                !ridesError &&
                rides.length > 0 && (
                  <div className="rides-list">
                    {rides.map((ride) => {
                      const canCancel =
                        ride.status === "REQUESTED" ||
                        ride.status === "ACCEPTED";

                      const isCancelling =
                        cancellingRideId === ride.id;

                      return (
                        <article
                          className="ride-history-card"
                          key={ride.id}
                        >
                          <div className="ride-history-top">
                            <span className="ride-history-date">
                              <Clock3 size={15} />
                              {formatDate(ride.createdAt)}
                            </span>

                            <span
                              className={`ride-history-status ${ride.status.toLowerCase()}`}
                            >
                              {renderRideStatus(ride.status)}
                            </span>
                          </div>

                          <div className="ride-history-route">
                            <div className="ride-history-route-icon">
                              <span className="route-dot pickup-dot" />
                              <span className="route-line" />
                              <span className="route-dot destination-dot" />
                            </div>

                            <div className="ride-history-locations">
                              <div>
                                <span>Pickup</span>
                                <strong>{ride.pickup}</strong>
                              </div>

                              <div>
                                <span>Destination</span>
                                <strong>{ride.destination}</strong>
                              </div>
                            </div>
                          </div>

                          <div className="ride-history-bottom">
                            <div>
                              <span>Ride fare</span>
                              <strong>
                                ₹{Number(ride.fare).toFixed(2)}
                              </strong>
                            </div>

                            <div>
                              <span>Booking ID</span>
                              <strong className="ride-history-id">
                                {ride.id.slice(0, 8).toUpperCase()}
                              </strong>
                            </div>
                          </div>

                          {ride.status === "COMPLETED" && (
                            <div className="ride-payment-panel">
                              {!ride.payment && (
                                <button
                                  type="button"
                                  className="payment-action-button"
                                  onClick={() => handleCreatePayment(ride.id)}
                                  disabled={paymentBusyRideId !== null}
                                >
                                  {paymentBusyRideId === ride.id ? (
                                    <>
                                      <LoaderCircle size={15} className="booking-spinner" />
                                      Creating payment...
                                    </>
                                  ) : (
                                    <>
                                      <Wallet size={16} />
                                      Pay now · ₹{Number(ride.fare).toFixed(2)}
                                    </>
                                  )}
                                </button>
                              )}

                              {ride.payment && (
                                <>
                                  <div className="payment-status-row">
                                    <span>Payment status</span>
                                    <strong className={`payment-status ${ride.payment.status.toLowerCase()}`}>
                                      {ride.payment.status}
                                    </strong>
                                  </div>

                                  {ride.payment.status === "PENDING" && (
                                    <div className="payment-simulation-actions">
                                      <button
                                        type="button"
                                        className="payment-action-button"
                                        onClick={() => handlePaymentStatus(ride.id, ride.payment!.id, "PAID")}
                                        disabled={paymentBusyRideId !== null}
                                      >
                                        {paymentBusyRideId === ride.id ? "Updating..." : "Simulate successful payment"}
                                      </button>
                                      <button
                                        type="button"
                                        className="payment-fail-button"
                                        onClick={() => handlePaymentStatus(ride.id, ride.payment!.id, "FAILED")}
                                        disabled={paymentBusyRideId !== null}
                                      >
                                        Simulate failed payment
                                      </button>
                                    </div>
                                  )}
                                </>
                              )}
                              <p className="payment-demo-note">
                                Demo payment only. No real money is collected.
                              </p>
                            </div>
                          )}

                          {canCancel && (
                            <button
                              className="cancel-ride-button"
                              onClick={() =>
                                handleCancelRide(ride.id)
                              }
                              disabled={cancellingRideId !== null}
                            >
                              {isCancelling ? (
                                <>
                                  <LoaderCircle
                                    size={15}
                                    className="booking-spinner"
                                  />
                                  Cancelling...
                                </>
                              ) : (
                                "Cancel ride"
                              )}
                            </button>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
            </section>
          )}

          {/* PROFILE */}
          {activePage === "Profile" && (
            <section className="profile-section">
              <div className="profile-heading">
                <div>
                  <span className="card-eyebrow">ACCOUNT INFORMATION</span>
                  <h2>My Profile</h2>
                  <p>Manage and view your CabGo account information.</p>
                </div>

                <button
                  className="refresh-rides-button"
                  onClick={fetchProfile}
                  disabled={profileLoading}
                >
                  {profileLoading ? (
                    <LoaderCircle size={16} className="booking-spinner" />
                  ) : (
                    <RefreshCw size={16} />
                  )}
                  Refresh
                </button>
              </div>

              {profileError && (
                <div className="booking-alert error-alert" role="alert">
                  <AlertCircle size={18} />
                  {profileError}
                </div>
              )}

              {profileLoading ? (
                <div className="profile-loading">
                  <LoaderCircle size={28} className="booking-spinner" />
                  <p>Loading your profile...</p>
                </div>
              ) : (
                !profileError && (
                  <>
                    <div className="profile-card">
                      <div className="profile-card-header">
                        <div className="profile-large-avatar">
                          {profileUser.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3>{profileUser.name}</h3>
                          <span className="profile-role">
                            <BadgeCheck size={15} />
                            {profileUser.role}
                          </span>
                        </div>
                        {!isEditingProfile && (
                          <button
                            type="button"
                            className="refresh-rides-button profile-edit-button"
                            onClick={() => {
                              setEditName(profileUser.name);
                              setEditPhone(profileUser.phone ?? "");
                              setProfileSaveError("");
                              setProfileSaveSuccess("");
                              setIsEditingProfile(true);
                            }}
                          >
                            Edit Profile
                          </button>
                        )}
                      </div>

                      {isEditingProfile ? (
                        <form className="profile-edit-form" onSubmit={handleUpdateProfile}>
                          <div className="profile-edit-field">
                            <label htmlFor="profile-name">Full Name</label>
                            <input
                              id="profile-name"
                              type="text"
                              value={editName}
                              onChange={(event) => setEditName(event.target.value)}
                              minLength={2}
                              maxLength={100}
                              autoComplete="name"
                              required
                              disabled={profileSaving}
                            />
                          </div>
                          <div className="profile-edit-field">
                            <label htmlFor="profile-email">Email Address</label>
                            <input id="profile-email" type="email" value={profileUser.email} disabled />
                            <small>Email address cannot be changed here.</small>
                          </div>
                          <div className="profile-edit-field">
                            <label htmlFor="profile-phone">Phone Number</label>
                            <input
                              id="profile-phone"
                              type="tel"
                              value={editPhone}
                              onChange={(event) => setEditPhone(event.target.value)}
                              placeholder="Enter your phone number"
                              autoComplete="tel"
                              maxLength={20}
                              disabled={profileSaving}
                            />
                          </div>
                          <div className="profile-edit-field">
                            <label htmlFor="profile-role">Account Role</label>
                            <input id="profile-role" value={profileUser.role} disabled />
                          </div>

                          {profileSaveError && (
                            <div className="booking-alert error-alert" role="alert">
                              <AlertCircle size={18} />
                              {profileSaveError}
                            </div>
                          )}

                          <div className="profile-edit-actions">
                            <button
                              type="button"
                              className="refresh-rides-button"
                              onClick={handleCancelProfileEdit}
                              disabled={profileSaving}
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="primary-book-button"
                              disabled={profileSaving}
                            >
                              {profileSaving ? (
                                <>
                                  <LoaderCircle size={17} className="booking-spinner" />
                                  Saving...
                                </>
                              ) : (
                                <>
                                  Save Changes
                                  <CheckCircle2 size={17} />
                                </>
                              )}
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="profile-details">
                          <div className="profile-detail-item">
                            <span className="profile-detail-icon"><UserRound size={20} /></span>
                            <div><span>Full Name</span><strong>{profileUser.name}</strong></div>
                          </div>
                          <div className="profile-detail-item">
                            <span className="profile-detail-icon"><Mail size={20} /></span>
                            <div><span>Email Address</span><strong>{profileUser.email}</strong></div>
                          </div>
                          <div className="profile-detail-item">
                            <span className="profile-detail-icon"><Phone size={20} /></span>
                            <div><span>Phone Number</span><strong>{profileUser.phone || "Not provided"}</strong></div>
                          </div>
                          <div className="profile-detail-item">
                            <span className="profile-detail-icon"><ShieldCheck size={20} /></span>
                            <div><span>Account Role</span><strong>{profileUser.role}</strong></div>
                          </div>
                        </div>
                      )}
                    </div>

                    {profileSaveSuccess && (
                      <div className="booking-alert success-alert" role="status">
                        <CheckCircle2 size={18} />
                        {profileSaveSuccess}
                      </div>
                    )}

                    <div className="profile-security-note">
                      <ShieldCheck size={23} />
                      <div>
                        <strong>Your account is protected</strong>
                        <p>
                          Your profile information is retrieved securely using
                          your authenticated CabGo account.
                        </p>
                      </div>
                    </div>
                  </>
                )
              )}
            </section>
          )}

          {/* SETTINGS */}
          {activePage === "Settings" && (
            <section className="coming-soon-card">
              <span className="coming-soon-icon">
                <Settings size={32} />
              </span>

              <h2>Settings</h2>

              <p>
                Account preferences and settings will be available here.
              </p>

              <button
                className="primary-book-button"
                onClick={() => setActivePage("Overview")}
              >
                Back to overview
              </button>
            </section>
          )}
        </section>

        <footer className="rider-footer">
          CabGo · Your journey, your way.
        </footer>
      </main>
    </div>
  );
}
