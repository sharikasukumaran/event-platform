
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/http";
import { validateLogin } from "../utils/validators";

function LoginForm() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const validation = validateLogin({ username, password });
    if (!validation.isValid) {
      setError(Object.values(validation.errors)[0]);
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest("/accounts/token/", {
        method: "POST",
        body: JSON.stringify({ username, password })
      });

      localStorage.setItem("accessToken", data.access);
      localStorage.setItem("refreshToken", data.refresh);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Unable to sign in. Please check your details.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-visual">
        <div className="auth-brand">
          <div className="brand-icon">E</div>
          <span>EventFlow</span>
        </div>
        <div className="auth-visual-content">
          <span className="visual-tag">EVENT MANAGEMENT PLATFORM</span>
          <h1>Bring your events to life.</h1>
          <p>Create memorable events, manage registrations and connect with your audience — all in one place.</p>
          <div className="visual-decoration">
            <div className="decoration-card">
              <span className="decoration-icon">✦</span>
              <div>
                <strong>Plan. Publish. Connect.</strong>
                <small>Everything your event needs.</small>
              </div>
            </div>
          </div>
        </div>
        <p className="visual-footer">Your events, organized beautifully.</p>
      </section>

      <main className="auth-main">
        <div className="auth-card">
          <div className="mobile-brand">
            <div className="brand-icon">E</div>
            <span>EventFlow</span>
          </div>

          <div className="auth-heading">
            <span className="welcome-label">WELCOME BACK</span>
            <h2>Organizer login</h2>
            <p>Sign in to manage your events and registrations.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {error && <div className="auth-error">{error}</div>}

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="auth-divider"><span>NEW TO EVENTFLOW?</span></div>

          <p className="auth-signup">
            Don't have an account? <Link to="/signup">Create an account</Link>
          </p>
        </div>

        <p className="auth-copyright">© 2026 EventFlow. All rights reserved.</p>
      </main>
    </div>
  );
}

export default LoginForm;
