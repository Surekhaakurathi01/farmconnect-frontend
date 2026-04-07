import { Navigate } from "react-router-dom";
import { clearAuthSession, getStoredAuthUser, getStoredToken } from "../services/apiClient";

const roleHomeMap = {
  FARMER: "/farmer",
  EXPERT: "/expert",
  ADMIN: "/admin",
  PUBLIC: "/public",
};

function ProtectedRoute({ children, allowedRoles }) {
  const token = getStoredToken();
  const user = getStoredAuthUser();

  if (!user) {
    return <Navigate to="/" replace />;
  }

  const isEmailVerified =
    typeof user.isEmailVerified === "boolean" ? user.isEmailVerified : true;
  const accountStatus = String(user.accountStatus || user.status || "ACTIVE").toUpperCase();
  const isAuthorized =
    typeof user.isAuthorized === "boolean" ? user.isAuthorized : accountStatus === "ACTIVE";

  if (!token || !isEmailVerified || !isAuthorized || accountStatus !== "ACTIVE") {
    clearAuthSession();
    return <Navigate to="/" replace />;
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
    const role = (user.role || "").toUpperCase();
    if (!allowedRoles.includes(role)) {
      return <Navigate to={roleHomeMap[role] || "/"} replace />;
    }
  }

  return children;
}

export default ProtectedRoute;