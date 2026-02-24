import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUser, FaLock, FaUserTag, FaSeedling } from "react-icons/fa6";
import { DEMO_CREDENTIALS, loginUser } from "../services/authService";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("FARMER");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter email and password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await loginUser({
        email: email.trim(),
        password,
        role,
      });

      const data = response?.data || {};
      const user = {
        name: data.name,
        email: data.email || email.trim().toLowerCase(),
        role: data.role || role,
        profile: data.profile || {}
      };

      const profileStore = JSON.parse(localStorage.getItem("farmconnect_profiles") || "{}");
      profileStore[user.email] = {
        ...(profileStore[user.email] || {}),
        name: user.name,
        role: user.role,
        ...(user.profile || {})
      };

      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("farmconnect_profiles", JSON.stringify(profileStore));

      if (user.role === "FARMER") navigate("/farmer");
      else if (user.role === "EXPERT") navigate("/expert");
      else if (user.role === "ADMIN") navigate("/admin");
      else navigate("/public-dashboard");
    } catch (loginError) {
      const message =
        loginError?.response?.data?.message ||
        loginError?.message ||
        "Invalid credentials. Please try again.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page auth-page-login">
      <div className="auth-login-overlay" aria-hidden="true"></div>

      <div className="auth-container auth-container-login">
        <h2>Welcome Back</h2>
        <p className="auth-subtitle">Sign in to continue managing your farm operations.</p>

        <form onSubmit={handleLogin}>
          {error && <p className="auth-error">{error}</p>}

          <div className="input-group">
            <FaUser />
            <input
              type="email"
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
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="FARMER">Farmer</option>
              <option value="EXPERT">Expert</option>
              <option value="ADMIN">Admin</option>
              <option value="PUBLIC">Public</option>
            </select>
          </div>

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Logging in..." : "Login"}
          </button>

          <div className="demo-credentials-box">
            <h4>Demo Credentials</h4>
            {DEMO_CREDENTIALS.map((credential) => (
              <button
                key={credential.email}
                type="button"
                className="demo-credential-btn"
                onClick={() => {
                  setEmail(credential.email);
                  setPassword(credential.password);
                  setRole(credential.role);
                  setError("");
                }}
              >
                {credential.role} • {credential.email}
              </button>
            ))}
          </div>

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