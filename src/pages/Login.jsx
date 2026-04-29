import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FaUser, FaLock, FaUserTag, FaSeedling } from "react-icons/fa6";
import { loginUser, resendOtp } from "../services/authService";
import { persistAuthSession } from "../services/apiClient";

const ROLE_HOME_MAP = {
  FARMER: "/farmer",
  EXPERT: "/expert",
  ADMIN: "/admin",
  PUBLIC: "/public",
};

const normalizeEmail = (value) => value.trim().toLowerCase();
const normalizeRole = (value) => (value || "").toUpperCase();
const likelyVerificationError = (message) => /verify|verification|otp/i.test(String(message || ""));
const isNetworkError = (error) => String(error?.message || "").toLowerCase() === "network error";

const buildLoggedInUser = (responseData, fallbackEmail, fallbackRole) => ({
  id: responseData?.id || responseData?.user?.id || null,
  name: responseData?.fullName || responseData?.name || "",
  email: responseData?.email || normalizeEmail(fallbackEmail),
  role: normalizeRole(responseData?.role || fallbackRole),
  isEmailVerified:
    typeof responseData?.isEmailVerified === "boolean"
      ? responseData.isEmailVerified
      : typeof responseData?.emailVerified === "boolean"
        ? responseData.emailVerified
        : true,
  accountStatus: String(responseData?.accountStatus || responseData?.status || "ACTIVE").toUpperCase(),
  isAuthorized:
    typeof responseData?.isAuthorized === "boolean"
      ? responseData.isAuthorized
      : String(responseData?.accountStatus || responseData?.status || "ACTIVE").toUpperCase() === "ACTIVE",
  profile: responseData?.profile || {},
});

const getProfileStore = () => {
  try {
    return JSON.parse(localStorage.getItem("farmconnect_profiles") || "{}");
  } catch {
    return {};
  }
};

const persistProfile = (user) => {
  const profileStore = getProfileStore();
  profileStore[user.email] = {
    ...(profileStore[user.email] || {}),
    name: user.name,
    role: user.role,
    ...(user.profile || {}),
  };
  localStorage.setItem("farmconnect_profiles", JSON.stringify(profileStore));
};

function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("FARMER");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState("");
  const [verificationInfo, setVerificationInfo] = useState("");

  useEffect(() => {
    if (searchParams.get("verified") === "1") {
      setVerificationInfo("Email verified successfully. You can now sign in.");
      navigate("/", { replace: true });
    }
  }, [navigate, searchParams]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setVerificationInfo("");
    setPendingVerificationEmail("");
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || !password) {
      setError("Please enter email and password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await loginUser({
        email: normalizedEmail,
        password,
      });

      const data = response?.data || {};
      const user = buildLoggedInUser(data.user || data, normalizedEmail, role);

      if (data.requiresEmailVerification || user.isEmailVerified === false) {
        setPendingVerificationEmail(user.email || normalizedEmail);
        setError("Please verify your email with OTP before logging in.");
        return;
      }

      if (!user.isAuthorized || user.accountStatus !== "ACTIVE") {
        setError("Your account is not authorized to access this platform. Contact support.");
        return;
      }

      persistProfile(user);

      persistAuthSession({
        user,
        token: data.token || data.accessToken || data.jwt || data.authToken || null,
      });

      navigate(ROLE_HOME_MAP[user.role] || "/public-dashboard");

    } catch (loginError) {
      const message = loginError?.response?.data?.message ||
        (isNetworkError(loginError)
          ? `Cannot reach the backend API at ${import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"}. Make sure the backend is running and CORS allows requests from this frontend.`
          : loginError?.message ||
            "Invalid credentials. Please try again.");

      if (likelyVerificationError(message)) {
        setPendingVerificationEmail(normalizedEmail);
      }

      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!pendingVerificationEmail) {
      return;
    }

    setVerificationInfo("");
    setError("");

    try {
      const response = await resendOtp(pendingVerificationEmail);
      const message =
        response?.data?.message ||
        "OTP sent to your email. Please check your inbox.";
      setVerificationInfo(message);
    } catch (resendError) {
      const message =
        resendError?.response?.data?.message ||
        resendError?.message ||
        "Could not resend OTP right now.";
      setError(message);
    }
  };

  return (
    <div className="auth-page auth-page-login">
      <div className="auth-login-overlay" aria-hidden="true"></div>

      <div className="auth-container auth-container-login">
        <h2>Welcome Back</h2>
        <p className="auth-subtitle">Sign in with your registered email address to continue managing your farm operations.</p>

        <form onSubmit={handleLogin}>
          {error && <p className="auth-error">{error}</p>}
          {verificationInfo && <p className="auth-success">{verificationInfo}</p>}

          <div className="input-group">
            <FaUser />
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <FaLock />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <FaUserTag />
            <select value={role} onChange={(e) => setRole(normalizeRole(e.target.value))}>
              <option value="FARMER">Farmer</option>
              <option value="EXPERT">Expert</option>
              <option value="ADMIN">Admin</option>
              <option value="PUBLIC">Public</option>
            </select>
          </div>

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Logging in..." : "Login"}
          </button>

          {pendingVerificationEmail && (
            <>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate(`/verify-email?email=${encodeURIComponent(pendingVerificationEmail)}`)}
              >
                Verify With OTP
              </button>
              <button type="button" className="btn-secondary" onClick={handleResendVerification}>
                Resend OTP
              </button>
            </>
          )}

          <p className="auth-switch-text">
            New user? <Link to="/register">Sign up first</Link>
          </p>
        </form>
      </div>

      <div className="auth-login-copy">
        <FaSeedling />
        <h3>Smart Agriculture, Simplified</h3>
        <p>Connect farmers, experts, and administrators on one modern platform.</p>
      </div>
    </div>
  );
}

export default Login;