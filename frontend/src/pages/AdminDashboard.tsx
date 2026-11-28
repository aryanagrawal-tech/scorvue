
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/dashboard.css";
import "../styles/admin.css";

// Improve ui of admin dashboard

interface User {
  _id: string;
  username: string;
  email: string;
  isEmailVerified: boolean;
  createdAt: string;
}

function AdminDashboard() {
  const navigate = useNavigate();

  const [users, setUsers] = useState<User[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      const token = sessionStorage.getItem("scorvueAdminToken");
      const isLoggedIn = sessionStorage.getItem("scorvueAdminLoggedIn");

      if (!token || isLoggedIn !== "true") {
        navigate("/admin/login", { replace: true });
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "http://localhost:5000/api/admin/users",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
          sessionStorage.removeItem("scorvueAdminToken");
          sessionStorage.removeItem("scorvueAdminLoggedIn");

          alert("Your admin session has expired. Please login again.");
          navigate("/admin/login", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch users");
        }

        setUsers(data.users || []);
        setTotalUsers(data.totalUsers || 0);

      } catch (error) {
        console.error("Admin dashboard error:", error);

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load dashboard data"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [navigate]);

  const handleLogout = () => {
    sessionStorage.removeItem("scorvueAdminToken");
    sessionStorage.removeItem("scorvueAdminLoggedIn");
    sessionStorage.removeItem("scorvueAdminUsername");

    alert("Admin logged out successfully!");

    navigate("/admin/login", { replace: true });
  };

  const verifiedUsers = users.filter(
    (user) => user.isEmailVerified
  ).length;

  return (
    <div className="dashboard-page">

      {/* NAVBAR */}
      <nav className="dashboard-navbar">

        <div className="dashboard-logo">
          SCOR<span>VUE</span>
        </div>

        <div className="navbar-right">
          <span className="welcome-user">
            👤 Administrator
          </span>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>

      </nav>

      {/* MAIN CONTENT */}
      <main className="dashboard-container">

        {/* WELCOME */}
        <section className="welcome-section">

          <p className="small-heading">
            ADMINISTRATION DASHBOARD
          </p>

          <h1>Welcome, Administrator! 👋</h1>

          <p>
            Manage and monitor registered users on the SCORVUE platform.
          </p>

        </section>

        {/* STATISTICS */}
        <section className="top-cards">

          <div className="profile-card">

            <div className="profile-icon">👥</div>

            <div className="profile-info">
              <h2>{loading ? "..." : totalUsers}</h2>
              <p>Total Registered Users</p>
              <span className="status">● User Records</span>
            </div>

          </div>

          <div className="progress-card">

            <div className="progress-header">
              <div>
                <p>Verified Users</p>
                <h2>{loading ? "..." : verifiedUsers}</h2>
              </div>

              <span className="progress-icon">✓</span>
            </div>

            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{
                  width: `${
                    totalUsers > 0
                      ? (verifiedUsers / totalUsers) * 100
                      : 0
                  }%`,
                }}
              />
            </div>

            <p className="progress-text">
              {loading
                ? "Loading user information..."
                : `${verifiedUsers} of ${totalUsers} users have verified their email.`}
            </p>

          </div>

        </section>

        {/* REGISTERED USERS */}
        <section className="features-section">

          <div className="section-heading">

            <p className="small-heading">
              USER MANAGEMENT
            </p>

            <h2>Registered Users</h2>

            <p className="admin-description">
              View the registered users and their account information.
            </p>

          </div>

          {loading ? (
            <div className="admin-message">
              Loading registered users...
            </div>
          ) : error ? (
            <div className="admin-error">
              {error}
            </div>
          ) : users.length === 0 ? (
            <div className="admin-message">
              No registered users found.
            </div>
          ) : (

            <div className="admin-table-wrapper">

              <table className="admin-users-table">

                <thead>
                  <tr>
                    <th>Sr. No.</th>
                    <th>Username</th>
                    <th>Email Address</th>
                    <th>Email Status</th>
                    <th>Registration Date</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((user, index) => (
                    <tr key={user._id}>

                      <td>{index + 1}</td>

                      <td className="admin-username">
                        {user.username}
                      </td>

                      <td>{user.email}</td>

                      <td>
                        <span
                          className={
                            user.isEmailVerified
                              ? "admin-status verified"
                              : "admin-status pending"
                          }
                        >
                          {user.isEmailVerified
                            ? "Verified"
                            : "Not Verified"}
                        </span>
                      </td>

                      <td>
                        {new Date(user.createdAt).toLocaleDateString(
                          "en-IN",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          )}

        </section>

        <footer className="dashboard-footer">
          © 2026 SCORVUE Admin Panel
        </footer>

      </main>

    </div>
  );
}

export default AdminDashboard;
