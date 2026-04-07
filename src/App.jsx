import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyEmail from "./pages/VerifyEmail";
import PublicPortal from "./pages/PublicPortal";
import Profile from "./pages/Profile";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import { authErrorEventName, clearAuthSession } from "./services/apiClient";

// Lazy-load large dashboard components for code-splitting
const FarmerDashboard = lazy(() => import("./pages/FarmerDashboard"));
const ExpertDashboard = lazy(() => import("./pages/ExpertDashboard"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));

// Loading fallback component
const DashboardLoader = () => (
  <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", fontSize: "18px" }}>
    <p>Loading dashboard...</p>
  </div>
);

const protectedRoutes = [
  {
    path: "/farmer",
    allowedRoles: ["FARMER"],
    component: FarmerDashboard,
  },
  {
    path: "/expert",
    allowedRoles: ["EXPERT"],
    component: ExpertDashboard,
  },
  {
    path: "/admin",
    allowedRoles: ["ADMIN"],
    component: AdminDashboard,
  },
];

function App() {
  useEffect(() => {
    const handleAuthError = () => {
      clearAuthSession();
      if (window.location.pathname !== "/") {
        window.location.href = "/";
      }
    };

    window.addEventListener(authErrorEventName, handleAuthError);
    return () => window.removeEventListener(authErrorEventName, handleAuthError);
  }, []);

  return (
    <Router>
      <Navbar />

      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/public" element={<PublicPortal />} />
        <Route path="/public-dashboard" element={<Navigate to="/public" replace />} />

        {protectedRoutes.map((routeConfig) => {
          const Component = routeConfig.component;
          return (
            <Route
              key={routeConfig.path}
              path={routeConfig.path}
              element={
                <Suspense fallback={<DashboardLoader />}>
                  <ProtectedRoute allowedRoles={routeConfig.allowedRoles}>
                    <Component />
                  </ProtectedRoute>
                </Suspense>
              }
            />
          );
        })}

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;