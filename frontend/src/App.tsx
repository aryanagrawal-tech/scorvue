
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import MockInterview from "./pages/MockInterview";
import CodingArena from "./pages/CodingArena";
import ResumeAnalyzer from "./pages/ResumeAnalyzer";

// Admin Pages
import AdminLogin from "./pages/AdminLogin";
import AdminVerifyOTP from "./pages/AdminVerifyOTP";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Default */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* User Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* User Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* User Modules */}
        <Route path="/mock-interview" element={<MockInterview />} />
        <Route path="/coding" element={<CodingArena />} />
        <Route path="/resume" element={<ResumeAnalyzer />} />

        {/* Admin Authentication */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/verify-otp" element={<AdminVerifyOTP />} />

        {/* Admin Dashboard */}
        <Route path="/admin/dashboard" element={<AdminDashboard />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
