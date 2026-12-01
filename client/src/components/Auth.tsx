
import { useState, type FormEvent } from "react";
import { ArrowLeft, CarFront, Eye, EyeOff, UserRound } from "lucide-react";
import { loginUser, registerUser } from "../services/api.ts";
import type { User } from "../services/api.ts";
import "./Auth.css";

interface AuthProps {
  onBack: () => void;
  onAuthenticated: (user: User, token: string) => void;
}

type AuthMode = "login" | "register";
type AccountRole = "RIDER" | "DRIVER";

function Auth({ onBack, onAuthenticated }: AuthProps) {
  const [mode, setMode] = useState<AuthMode>("register");
  const [role, setRole] = useState<AccountRole>("RIDER");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "register") {
        const response = await registerUser({
          name,
          email,
          password,
          phone: phone || undefined,
          role,
        });

        onAuthenticated(response.user, response.token);
      } else {
        const response = await loginUser({ email, password });
        onAuthenticated(response.user, response.token);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <button className="auth-back" onClick={onBack}>
        <ArrowLeft size={17} /> Back to home
      </button>

      <section className="auth-card">
        <div className="auth-brand">
          <span><CarFront size={25} /></span>
          CabGo.
        </div>

        <div className="auth-heading">
          <span className="auth-kicker">WELCOME TO CABGO</span>
          <h1>{mode === "register" ? "Create your account" : "Welcome back"}</h1>
          <p>
            {mode === "register"
              ? "Join us and make every journey simpler."
              : "Sign in to continue your journey."}
          </p>
        </div>

        <div className="auth-tabs">
          <button
            className={mode === "register" ? "active" : ""}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            Register
          </button>
          <button
            className={mode === "login" ? "active" : ""}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            Login
          </button>
        </div>

        {mode === "register" && (
          <div className="role-selection">
            <p>Choose your account type</p>
            <div className="role-options">
              <button
                type="button"
                className={role === "RIDER" ? "role-option selected" : "role-option"}
                onClick={() => setRole("RIDER")}
              >
                <UserRound size={20} />
                <span>Rider</span>
              </button>

              <button
                type="button"
                className={role === "DRIVER" ? "role-option selected" : "role-option"}
                onClick={() => setRole("DRIVER")}
              >
                <CarFront size={20} />
                <span>Driver</span>
              </button>
            </div>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === "register" && (
            <>
              <label>
                Full name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  autoComplete="name"
                />
              </label>

              <label>
                Phone number
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter your phone number"
                  autoComplete="tel"
                />
              </label>
            </>
          )}

          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              autoComplete="email"
            />
          </label>

          <label>
            Password
            <span className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                minLength={8}
                autoComplete={mode === "register" ? "new-password" : "current-password"}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>

          {error && <p className="auth-error">{error}</p>}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : mode === "register"
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        <p className="auth-switch">
          {mode === "register" ? "Already have an account?" : "New to CabGo?"}
          <button
            onClick={() => {
              setMode(mode === "register" ? "login" : "register");
              setError("");
            }}
          >
            {mode === "register" ? "Sign in" : "Create account"}
          </button>
        </p>
      </section>

      <p className="auth-footer">CabGo · Your journey, your way.</p>
    </main>
  );
}

export default Auth;
