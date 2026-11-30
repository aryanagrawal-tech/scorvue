
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/dashboard.css";
import "../styles/admin.css";

interface User {
  _id: string;
  username: string;
  email: string;
  isEmailVerified: boolean;
  createdAt: string;
}

interface ActivityUser {
  _id: string;
  username: string;
  email: string;
}

interface Interview {
  _id: string;
  userId: ActivityUser | null;
  category: string;
  questions: string[];
  answers: string[];
  score: number;
  feedback: string;
  createdAt: string;
}

interface CodingSubmission {
  _id: string;
  userId: ActivityUser | null;
  question: string;
  code: string;
  passed: boolean;
  score: number;
  createdAt: string;
}

interface ResumeAnalysis {
  _id: string;
  userId: ActivityUser | null;
  fileName: string;
  score: number;
  suggestions: string[];
  createdAt: string;
}

interface ActivityData {
  totalInterviews: number;
  totalCodingSubmissions: number;
  totalResumeAnalyses: number;
  interviews: Interview[];
  codingSubmissions: CodingSubmission[];
  resumeAnalyses: ResumeAnalysis[];
}

function AdminDashboard() {
  const navigate = useNavigate();

  const [users, setUsers] = useState<User[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);

  const [activity, setActivity] = useState<ActivityData>({
    totalInterviews: 0,
    totalCodingSubmissions: 0,
    totalResumeAnalyses: 0,
    interviews: [],
    codingSubmissions: [],
    resumeAnalyses: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = sessionStorage.getItem("scorvueAdminToken");
      const isLoggedIn = sessionStorage.getItem(
        "scorvueAdminLoggedIn"
      );

      if (!token || isLoggedIn !== "true") {
        navigate("/admin/login", { replace: true });
        return;
      }

      try {
        setLoading(true);
        setError("");

        const [usersResponse, activityResponse] =
          await Promise.all([
            fetch("http://localhost:5000/api/admin/users", {
              method: "GET",
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }),

            fetch("http://localhost:5000/api/admin/activity", {
              method: "GET",
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }),
          ]);

        const usersData = await usersResponse.json();
        const activityData = await activityResponse.json();

        if (
          usersResponse.status === 401 ||
          usersResponse.status === 403 ||
          activityResponse.status === 401 ||
          activityResponse.status === 403
        ) {
          sessionStorage.removeItem("scorvueAdminToken");
          sessionStorage.removeItem("scorvueAdminLoggedIn");

          alert(
            "Your admin session has expired. Please login again."
          );

          navigate("/admin/login", { replace: true });
          return;
        }

        if (!usersResponse.ok) {
          throw new Error(
            usersData.message || "Unable to fetch users"
          );
        }

        if (!activityResponse.ok) {
          throw new Error(
            activityData.message ||
              "Unable to fetch practice activity"
          );
        }

        setUsers(usersData.users || []);
        setTotalUsers(usersData.totalUsers || 0);

        setActivity({
          totalInterviews: activityData.totalInterviews || 0,
          totalCodingSubmissions:
            activityData.totalCodingSubmissions || 0,
          totalResumeAnalyses:
            activityData.totalResumeAnalyses || 0,
          interviews: activityData.interviews || [],
          codingSubmissions:
            activityData.codingSubmissions || [],
          resumeAnalyses: activityData.resumeAnalyses || [],
        });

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

    fetchDashboardData();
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

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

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
            Manage and monitor registered users and their
            practice activities on the SCORVUE platform.
          </p>

        </section>

        {/* USER STATISTICS */}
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

        {/* PRACTICE STATISTICS */}
        <section className="features-section">

          <div className="section-heading">

            <p className="small-heading">
              PLATFORM STATISTICS
            </p>

            <h2>Practice Activity Overview</h2>

            <p className="admin-description">
              Monitor the overall learning and practice
              activities of registered users.
            </p>

          </div>

          {error && (
            <div className="admin-error">
              {error}
            </div>
          )}

          <div className="top-cards">

            <div className="profile-card">
              <div className="profile-icon">🎤</div>

              <div className="profile-info">
                <h2>
                  {loading ? "..." : activity.totalInterviews}
                </h2>
                <p>Mock Interviews Completed</p>
                <span className="status">
                  ● Interview Records
                </span>
              </div>
            </div>

            <div className="profile-card">
              <div className="profile-icon">💻</div>

              <div className="profile-info">
                <h2>
                  {loading
                    ? "..."
                    : activity.totalCodingSubmissions}
                </h2>
                <p>Coding Submissions</p>
                <span className="status">
                  ● Coding Records
                </span>
              </div>
            </div>

            <div className="profile-card">
              <div className="profile-icon">📄</div>

              <div className="profile-info">
                <h2>
                  {loading
                    ? "..."
                    : activity.totalResumeAnalyses}
                </h2>
                <p>Resume Analyses</p>
                <span className="status">
                  ● Resume Records
                </span>
              </div>
            </div>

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
              View registered users and their account information.
            </p>

          </div>

          {loading ? (
            <div className="admin-message">
              Loading registered users...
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

                      <td>{formatDate(user.createdAt)}</td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          )}

        </section>

        {/* MOCK INTERVIEW ACTIVITY */}
        <section className="features-section">

          <div className="section-heading">

            <p className="small-heading">
              INTERVIEW MANAGEMENT
            </p>

            <h2>Mock Interview Activity</h2>

            <p className="admin-description">
              View users' interview categories, scores and feedback.
            </p>

          </div>

          {loading ? (
            <div className="admin-message">
              Loading interview activity...
            </div>
          ) : activity.interviews.length === 0 ? (
            <div className="admin-message">
              No interview records found.
            </div>
          ) : (

            <div className="admin-table-wrapper">

              <table className="admin-users-table">

                <thead>
                  <tr>
                    <th>Sr. No.</th>
                    <th>Username</th>
                    <th>Category</th>
                    <th>Score</th>
                    <th>Answered</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {activity.interviews.map((interview, index) => (
                    <tr key={interview._id}>

                      <td>{index + 1}</td>

                      <td className="admin-username">
                        {interview.userId?.username || "Unknown"}
                      </td>

                      <td>{interview.category}</td>

                      <td>{interview.score}%</td>

                      <td>
                        {interview.answers.filter(
                          (answer) => answer.trim() !== ""
                        ).length} / {interview.questions.length}
                      </td>

                      <td>{formatDate(interview.createdAt)}</td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          )}

        </section>

        {/* CODING ACTIVITY */}
        <section className="features-section">

          <div className="section-heading">

            <p className="small-heading">
              CODING MANAGEMENT
            </p>

            <h2>Coding Arena Activity</h2>

            <p className="admin-description">
              View users' coding submissions and their recorded results.
            </p>

          </div>

          {loading ? (
            <div className="admin-message">
              Loading coding activity...
            </div>
          ) : activity.codingSubmissions.length === 0 ? (
            <div className="admin-message">
              No coding submissions found.
            </div>
          ) : (

            <div className="admin-table-wrapper">

              <table className="admin-users-table">

                <thead>
                  <tr>
                    <th>Sr. No.</th>
                    <th>Username</th>
                    <th>Question</th>
                    <th>Score</th>
                    <th>Result</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {activity.codingSubmissions.map(
                    (submission, index) => (
                      <tr key={submission._id}>

                        <td>{index + 1}</td>

                        <td className="admin-username">
                          {submission.userId?.username || "Unknown"}
                        </td>

                        <td>{submission.question}</td>

                        <td>{submission.score}%</td>

                        <td>
                          <span
                            className={
                              submission.passed
                                ? "admin-status verified"
                                : "admin-status pending"
                            }
                          >
                            {submission.passed ? "Passed" : "Failed"}
                          </span>
                        </td>

                        <td>{formatDate(submission.createdAt)}</td>

                      </tr>
                    )
                  )}
                </tbody>

              </table>

            </div>
          )}

        </section>

        {/* RESUME ANALYSIS ACTIVITY */}
        <section className="features-section">

          <div className="section-heading">

            <p className="small-heading">
              RESUME MANAGEMENT
            </p>

            <h2>Resume Analysis Activity</h2>

            <p className="admin-description">
              View users' uploaded resume filenames and analysis scores.
            </p>

          </div>

          {loading ? (
            <div className="admin-message">
              Loading resume activity...
            </div>
          ) : activity.resumeAnalyses.length === 0 ? (
            <div className="admin-message">
              No resume analysis records found.
            </div>
          ) : (

            <div className="admin-table-wrapper">

              <table className="admin-users-table">

                <thead>
                  <tr>
                    <th>Sr. No.</th>
                    <th>Username</th>
                    <th>Resume File</th>
                    <th>Score</th>
                    <th>Suggestions</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {activity.resumeAnalyses.map(
                    (resume, index) => (
                      <tr key={resume._id}>

                        <td>{index + 1}</td>

                        <td className="admin-username">
                          {resume.userId?.username || "Unknown"}
                        </td>

                        <td>{resume.fileName}</td>

                        <td>{resume.score}%</td>

                        <td>{resume.suggestions.length}</td>

                        <td>{formatDate(resume.createdAt)}</td>

                      </tr>
                    )
                  )}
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
