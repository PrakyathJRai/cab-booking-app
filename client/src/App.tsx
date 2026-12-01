
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CarFront,
  CheckCircle2,
  Clock3,
  MapPin,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";

import Auth from "./components/Auth";
import RiderDashboard from "./pages/RiderDashboard";
import DriverDashboard from "./pages/DriverDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import type { User } from "./services/api";

import "./App.css";

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [message, setMessage] = useState("");

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const storedUser = sessionStorage.getItem("cabgo_user");
      return storedUser ? (JSON.parse(storedUser) as User) : null;
    } catch {
      sessionStorage.removeItem("cabgo_user");
      return null;
    }
  });

  const [isCheckingSession, setIsCheckingSession] = useState(true);

  // Check the existing login session
  useEffect(() => {
    const token = sessionStorage.getItem("cabgo_token");
    const storedUser = sessionStorage.getItem("cabgo_user");

    if (!token || !storedUser) {
      sessionStorage.removeItem("cabgo_token");
      sessionStorage.removeItem("cabgo_user");
      setCurrentUser(null);
    }

    setIsCheckingSession(false);
  }, []);

  // Handle successful login or registration
  const handleAuthenticated = (user: User, token: string) => {
    sessionStorage.setItem("cabgo_token", token);
    sessionStorage.setItem("cabgo_user", JSON.stringify(user));

    setCurrentUser(user);
    setShowAuth(false);
  };

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem("cabgo_token");
    sessionStorage.removeItem("cabgo_user");

    setCurrentUser(null);
    setShowAuth(false);
    setMenuOpen(false);
    setPickup("");
    setDestination("");
    setMessage("");
  };

  // Open authentication
  const openAuth = () => {
    setShowAuth(true);
    setMenuOpen(false);
  };

  // Landing page booking form
  const handleBooking = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setMessage("");

    if (!pickup.trim() || !destination.trim()) {
      setMessage("Please enter both pickup and destination locations.");
      return;
    }

    if (pickup.trim().toLowerCase() === destination.trim().toLowerCase()) {
      setMessage("Pickup and destination cannot be the same.");
      return;
    }

    if (!currentUser) {
      setMessage("Please sign in to continue booking your ride.");
      setShowAuth(true);
      return;
    }

    if (currentUser.role !== "RIDER") {
      setMessage("Only rider accounts can book a ride.");
      return;
    }

    setMessage("Welcome to CabGo! Continue from your Rider Dashboard.");
  };

  // Session loading screen
  if (isCheckingSession) {
    return (
      <div className="cabgo-loading">
        <div className="loading-brand">
          <CarFront size={28} />
          <span>CabGo.</span>
        </div>
        <p>Preparing your journey...</p>
      </div>
    );
  }

  // Authenticated user routing
  if (currentUser) {
    // Rider Dashboard
    if (currentUser.role === "RIDER") {
      return (
        <RiderDashboard
          user={currentUser}
          onLogout={handleLogout}
        />
      );
    }

    // Driver Dashboard
    if (currentUser.role === "DRIVER") {
      return (
        <DriverDashboard
          user={currentUser}
          onLogout={handleLogout}
        />
      );
    }

    // Admin Dashboard
    if (currentUser.role === "ADMIN") {
      return (
        <AdminDashboard
          user={currentUser}
          onLogout={handleLogout}
        />
      );
    }

    // Fallback for an unsupported role
    return (
      <div className="cabgo-loading">
        <div className="welcome-card">
          <div className="loading-brand">
            <CarFront size={28} />
            <span>CabGo.</span>
          </div>

          <span className="welcome-eyebrow">WELCOME TO CABGO</span>

          <h1>Hello, {currentUser.name}!</h1>

          <p>
  Your account role is not supported. Please contact the administrator.
</p>

          <button className="welcome-logout" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </div>
    );
  }

  // Authentication page
  if (showAuth) {
    return (
      <Auth
        onBack={() => setShowAuth(false)}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  // Public landing page
  return (
    <div className="cabgo-app">
      {/* NAVIGATION */}
      <header className="navbar">
        <a href="#home" className="brand">
          <span className="brand-icon">
            <CarFront size={23} />
          </span>
          <span>CabGo.</span>
        </a>

        <button
          className="mobile-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

        <nav className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>
            Home
          </a>

          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
            How it works
          </a>

          <a href="#why-cabgo" onClick={() => setMenuOpen(false)}>
            Why CabGo
          </a>

          <a href="#drivers" onClick={() => setMenuOpen(false)}>
            Drive with us
          </a>
        </nav>

        <button className="nav-cta" onClick={openAuth}>
          Get started <ArrowUpRight size={17} />
        </button>
      </header>

      {/* HERO */}
      <main>
        <section className="hero-section" id="home">
          <div className="hero-content">
            <div className="hero-eyebrow">
              <Sparkles size={14} />
              YOUR CITY. YOUR JOURNEY.
            </div>

            <h1>
              Every journey
              <br />
              begins with <span>CabGo.</span>
            </h1>

            <p className="hero-description">
              Get where you need to be with a simple, comfortable
              and convenient ride-booking experience.
            </p>

            <div className="hero-actions">
              <button
                className="hero-primary-button"
                onClick={openAuth}
              >
                Book your ride <ArrowRight size={18} />
              </button>

              <a href="#how-it-works" className="hero-secondary-button">
                Explore CabGo
              </a>
            </div>

            <div className="hero-trust">
              <div className="trust-item">
                <ShieldCheck size={17} />
                Simple booking
              </div>

              <div className="trust-item">
                <Clock3 size={17} />
                Convenient rides
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-visual-background" />

            <div className="hero-route-label pickup-label">
              <MapPin size={15} />
              <span>YOUR PICKUP</span>
            </div>

            <div className="hero-route-line">
              <span />
              <span />
              <span />
            </div>

            <div className="hero-car">
              <CarFront size={115} strokeWidth={1.15} />
            </div>

            <div className="hero-route-label destination-label">
              <MapPin size={15} />
              <span>YOUR DESTINATION</span>
            </div>

            <div className="hero-floating-card">
              <div className="floating-card-icon">
                <Zap size={19} />
              </div>

              <div>
                <strong>Ready when you are</strong>
                <p>Your next journey starts here.</p>
              </div>
            </div>
          </div>
        </section>

        {/* BOOKING SECTION */}
        <section className="booking-section">
          <div className="booking-heading">
            <span className="section-eyebrow">START YOUR JOURNEY</span>
            <h2>Where are you heading?</h2>
            <p>Enter your locations to get started.</p>
          </div>

          <form className="booking-form" onSubmit={handleBooking}>
            <div className="booking-field">
              <span className="field-icon pickup-field-icon">
                <MapPin size={19} />
              </span>

              <div className="booking-input-wrapper">
                <label htmlFor="pickup">Pickup location</label>
                <input
                  id="pickup"
                  type="text"
                  placeholder="Enter your pickup location"
                  value={pickup}
                  onChange={(event) => {
                    setPickup(event.target.value);
                    setMessage("");
                  }}
                />
              </div>
            </div>

            <div className="booking-field">
              <span className="field-icon destination-field-icon">
                <MapPin size={19} />
              </span>

              <div className="booking-input-wrapper">
                <label htmlFor="destination">Destination</label>
                <input
                  id="destination"
                  type="text"
                  placeholder="Where would you like to go?"
                  value={destination}
                  onChange={(event) => {
                    setDestination(event.target.value);
                    setMessage("");
                  }}
                />
              </div>
            </div>

            <button className="booking-submit" type="submit">
              Find a ride <ArrowRight size={18} />
            </button>
          </form>

          {message && (
            <p className="booking-message" role="status">
              {message}
            </p>
          )}
        </section>

        {/* HOW IT WORKS */}
        <section className="how-section" id="how-it-works">
          <div className="section-heading">
            <span className="section-eyebrow">A SIMPLE EXPERIENCE</span>
            <h2>Your ride in three easy steps.</h2>
            <p>Getting there doesn't have to be complicated.</p>
          </div>

          <div className="steps-grid">
            <article className="step-card">
              <span className="step-number">01</span>
              <div className="step-icon">
                <MapPin size={25} />
              </div>
              <h3>Choose your route</h3>
              <p>
                Enter your pickup point and destination to begin
                planning your journey.
              </p>
            </article>

            <article className="step-card">
              <span className="step-number">02</span>
              <div className="step-icon">
                <CarFront size={25} />
              </div>
              <h3>Find your ride</h3>
              <p>
                Request a ride and get connected with an available
                driver.
              </p>
            </article>

            <article className="step-card">
              <span className="step-number">03</span>
              <div className="step-icon">
                <CheckCircle2 size={25} />
              </div>
              <h3>Enjoy your journey</h3>
              <p>
                Follow your ride status and enjoy a convenient
                travel experience.
              </p>
            </article>
          </div>
        </section>

        {/* WHY CABGO */}
        <section className="benefits-section" id="why-cabgo">
          <div className="benefits-content">
            <span className="section-eyebrow">THE CABGO DIFFERENCE</span>

            <h2>
              A better way to
              <br />
              move around.
            </h2>

            <p>
              We believe booking a ride should be simple. CabGo brings
              the essential parts of your journey together in one
              convenient experience.
            </p>

            <div className="benefit-list">
              <div>
                <CheckCircle2 size={19} />
                Easy-to-use booking experience
              </div>

              <div>
                <CheckCircle2 size={19} />
                Clear ride status updates
              </div>

              <div>
                <CheckCircle2 size={19} />
                Convenient ride history
              </div>
            </div>

            <button className="benefits-button" onClick={openAuth}>
              Get started <ArrowRight size={17} />
            </button>
          </div>

          <div className="benefits-visual">
            <div className="benefits-circle">
              <CarFront size={100} strokeWidth={1.2} />
            </div>

            <div className="benefits-caption">
              <ShieldCheck size={20} />
              <span>Every journey matters.</span>
            </div>
          </div>
        </section>

        {/* DRIVER SECTION */}
        <section className="driver-section" id="drivers">
          <div>
            <span className="section-eyebrow">JOIN THE CABGO COMMUNITY</span>
            <h2>Want to drive with us?</h2>
            <p>
              Create a driver account and become part of the CabGo
              journey.
            </p>
          </div>

          <button
            className="driver-button"
            onClick={openAuth}
          >
            Join as a driver <ArrowUpRight size={18} />
          </button>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <a href="#home" className="brand footer-brand">
          <span className="brand-icon">
            <CarFront size={22} />
          </span>
          <span>CabGo.</span>
        </a>

        <p>CabGo · Your journey, your way.</p>

        <a href="#home" className="footer-top-link">
          Back to top <ArrowUpRight size={15} />
        </a>
      </footer>
    </div>
  );
}
