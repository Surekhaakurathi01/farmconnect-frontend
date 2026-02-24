import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import FarmerDashboard from "./pages/FarmerDashboard";
import ExpertDashboard from "./pages/ExpertDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import PublicPortal from "./pages/PublicPortal";
import Profile from "./pages/Profile";
import Navbar from "./components/Navbar";

function ProtectedRoute({ children, allowedRoles }) {
  const user = JSON.parse(localStorage.getItem("user"));
  const roleHomeMap = {
    FARMER: "/farmer",
    EXPERT: "/expert",
    ADMIN: "/admin",
    PUBLIC: "/public-dashboard"
  };

  if (!user) {
    return <Navigate to="/" />;
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
    const role = (user.role || "").toUpperCase();
    if (!allowedRoles.includes(role)) {
      return <Navigate to={roleHomeMap[role] || "/"} />;
    }
  }

  return children;
}

function App() {
  return (
    <Router>
      <Navbar />

      <Routes>

        {/* Public Routes */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/public" element={<PublicPortal />} />

        {/* Farmer Dashboard */}
        <Route
          path="/farmer"
          element={
            <ProtectedRoute allowedRoles={["FARMER"]}>
              <FarmerDashboard />
            </ProtectedRoute>
          }
        />

        {/* Expert Dashboard */}
        <Route
          path="/expert"
          element={
            <ProtectedRoute allowedRoles={["EXPERT"]}>
              <ExpertDashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/public-dashboard"
          element={
            <ProtectedRoute allowedRoles={["PUBLIC"]}>
              <PublicPortal />
            </ProtectedRoute>
          }
        />

        {/* Profile Page */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" />} />

      </Routes>
    </Router>
  );
}

export default App;