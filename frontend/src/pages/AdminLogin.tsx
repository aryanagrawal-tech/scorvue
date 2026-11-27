
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/auth.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim() || !password) {
      alert("Please enter your admin username and password");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/admin/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: username.trim(),
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Admin login failed");
        return;
      }

      sessionStorage.setItem(
        "scorvueAdminUsername",
        username.trim()
      );

      alert("OTP successfully sent. Please check your spam folder if you don't receive the OTP in your inbox.");

      navigate("/admin/verify-otp");
    } catch (error) {
      console.error("Admin login error:", error);

      alert(
        "Unable to connect to the server. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      {/* LEFT INFORMATION SECTION */}
      <div className="auth-info">

        <div className="brand">
          <div className="brand-icon">S</div>

          <span>
            SCOR<span className="brand-highlight">VUE</span>
          </span>
        </div>

        <div className="info-content">
          <p className="small-heading">
            ADMINISTRATION PORTAL
          </p>

          <h1>
            Manage.
            <br />
            Monitor.
            <br />
            <span>Empower.</span>
          </h1>

          <p className="info-text">
            Welcome to the SCORVUE administration portal.
            Access registered user information through a
            secure administrator login system.
          </p>

          <div className="feature-list">

            <div className="feature-item">
              <div className="feature-icon">✓</div>
              Secure Administrator Authentication
            </div>

            <div className="feature-item">
              <div className="feature-icon">✓</div>
              Email OTP Verification
            </div>

            <div className="feature-item">
              <div className="feature-icon">✓</div>
              Registered User Information
            </div>

          </div>
        </div>

        <p className="copyright">
          © 2026 SCORVUE. All rights reserved.
        </p>

      </div>

      {/* RIGHT LOGIN SECTION */}
      <div className="auth-form-section">

        <div className="auth-form-card">

          <div className="mobile-brand">
            <div className="brand-icon">S</div>

            <span>
              SCOR<span className="brand-highlight">VUE</span>
            </span>
          </div>

          <div className="form-heading">
            <p className="welcome-text">
              RESTRICTED ACCESS
            </p>

            <h2>Admin Login</h2>

            <p>
              Sign in to access the SCORVUE administration panel.
            </p>
          </div>

          <form onSubmit={handleAdminLogin}>

            <div className="input-group">
              <label htmlFor="admin-username">
                Admin Username
              </label>

              <div className="input-wrapper">
                <span className="input-icon">@</span>

                <input
                  id="admin-username"
                  type="text"
                  placeholder="Enter admin username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="admin-password">
                Password
              </label>

              <div className="input-wrapper">
                <span className="input-icon">●</span>

                <input
                  id="admin-password"
                  type="password"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>
            </div>

            <button
              className="login-btn"
              type="submit"
              disabled={loading}
            >
              {loading ? "Please wait..." : "Login"}

              {!loading && <span>→</span>}
            </button>

          </form>

          <div className="divider">
            <span>OR</span>
          </div>

          <p className="register-text">
            Are you a student?
            <Link to="/login">User Login</Link>
          </p>

        </div>

      </div>

    </div>
  );
}

export default AdminLogin;
