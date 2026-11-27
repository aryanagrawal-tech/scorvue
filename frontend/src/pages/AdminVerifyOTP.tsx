
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/auth.css";

function AdminVerifyOTP() {
  const navigate = useNavigate();

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const username = sessionStorage.getItem("scorvueAdminUsername");

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username) {
      alert("Admin session not found. Please login again.");
      navigate("/admin/login");
      return;
    }

    if (otp.length !== 6) {
      alert("Please enter a valid 6-digit OTP");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/admin/verify-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username,
            otp,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "OTP verification failed");
        return;
      }

      if (!data.token) {
        alert("Admin token was not received from the server");
        return;
      }

      sessionStorage.setItem("scorvueAdminToken", data.token);
      sessionStorage.setItem("scorvueAdminLoggedIn", "true");

      sessionStorage.removeItem("scorvueAdminUsername");

      alert("Admin login successful!");

      navigate("/admin/dashboard");

    } catch (error) {
      console.error("Admin OTP verification error:", error);

      alert(
        "Unable to connect to the server. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="otp-overlay">

      <div className="otp-card">

        <div className="otp-circle">
          ✉
        </div>

        <p className="otp-label">
          ADMIN TWO-STEP VERIFICATION
        </p>

        <h2>Verify Admin OTP</h2>

        <p className="otp-description">
          Enter the 6-digit verification code sent to your
          registered Admin email address.
        </p>

        <form onSubmit={handleVerifyOTP}>

          <input
            className="otp-input"
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="000000"
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, ""))
            }
            autoComplete="one-time-code"
            required
          />

          <button
            className="login-btn"
            type="submit"
            disabled={loading || otp.length !== 6}
          >
            {loading ? "Verifying..." : "Verify & Continue"}

            {!loading && <span>→</span>}
          </button>

        </form>

        <p className="otp-footer">
          <button
            type="button"
            onClick={() => navigate("/admin/login")}
            disabled={loading}
          >
            ← Back to Admin Login
          </button>
        </p>

        <p className="otp-footer">
          Your verification code expires after 5 minutes.
        </p>

      </div>

    </div>
  );
}

export default AdminVerifyOTP;
