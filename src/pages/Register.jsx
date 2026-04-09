import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { FaUser, FaEnvelope, FaLock, FaLeaf, FaPhone, FaLocationDot } from "react-icons/fa6";
import { FaUserTag } from "react-icons/fa6";
import { registerUser } from "../services/authService";

const normalizeEmail = (value) => value.trim().toLowerCase();
const normalizeRole = (value) => (value || "").toUpperCase();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGISTER_ROLES = ["FARMER", "EXPERT", "ADMIN", "PUBLIC"];

const getProfileStore = () => {
  try {
    return JSON.parse(localStorage.getItem("farmconnect_profiles") || "{}");
  } catch {
    return {};
  }
};

const buildProfileByRole = (role, values) => {
  return {
    role,
    phone: String(values.phone || "").trim(),
    location: String(values.location || "").trim(),
  };
};

const validateRegisterForm = (formData) => {
  const errors = {};
  const fullName = String(formData.fullName || "").trim();
  const email = normalizeEmail(formData.email || "");
  const password = String(formData.password || "");
  const confirmPassword = String(formData.confirmPassword || "");
  const phone = String(formData.phone || "").trim();
  const location = String(formData.location || "").trim();
  const role = normalizeRole(formData.role || "");

  if (!fullName) {
    errors.fullName = "Full name is required.";
  }

  if (!email) {
    errors.email = "Email is required.";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }

  if (!confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (password !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  if (!phone) {
    errors.phone = "Phone is required.";
  }

  if (!location) {
    errors.location = "Location is required.";
  }

  if (!REGISTER_ROLES.includes(role)) {
    errors.role = "Please select a valid role.";
  }

  return errors;
};

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    role: "FARMER",
    location: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "role" ? normalizeRole(value) : value,
    }));
    setFieldErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
    setError("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setFieldErrors({});

    const normalizedName = formData.fullName.trim();
    const normalizedEmail = normalizeEmail(formData.email);
    const normalizedRole = normalizeRole(formData.role);
    const validationErrors = validateRegisterForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const registrationPayload = {
        fullName: normalizedName,
        email: normalizedEmail,
        password: formData.password,
        phone: String(formData.phone || "").trim(),
        location: String(formData.location || "").trim(),
        role: normalizedRole,
      };

      await registerUser(registrationPayload);

      const profileStore = getProfileStore();
      const emailKey = normalizedEmail;
      const profile = buildProfileByRole(normalizedRole, {
        phone: formData.phone,
        location: formData.location,
      });

      profileStore[emailKey] = {
        name: normalizedName,
        role: normalizedRole,
        phone: profile.phone,
        location: profile.location,
        ...profile
      };
      localStorage.setItem("farmconnect_profiles", JSON.stringify(profileStore));

      setSuccess("Registration successful. OTP has been sent to your email for verification.");
      setTimeout(() => navigate(`/verify-email?email=${encodeURIComponent(normalizedEmail)}`), 1000);
    } catch (registerError) {
      const message =
        registerError?.response?.data?.message ||
        registerError?.message ||
        "Registration failed. Please try again.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page auth-page-register">
      <div className="auth-register-overlay" aria-hidden="true"></div>

      <div className="auth-container auth-container-register">
        <h2>Create Account</h2>
        <p className="auth-subtitle">Join FarmConnect and start collaborating efficiently.</p>

        <form onSubmit={handleRegister}>
          {error && <p className="auth-error">{error}</p>}
          {success && <p className="auth-success">{success}</p>}

          <div className="input-group">
            <FaUser />
            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>
          {fieldErrors.fullName && <p className="auth-field-error">{fieldErrors.fullName}</p>}

          <div className="input-group">
            <FaEnvelope />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          {fieldErrors.email && <p className="auth-field-error">{fieldErrors.email}</p>}

          <div className="input-group">
            <FaLock />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>
          {fieldErrors.password && <p className="auth-field-error">{fieldErrors.password}</p>}

          <div className="input-group">
            <FaLock />
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>
          {fieldErrors.confirmPassword && <p className="auth-field-error">{fieldErrors.confirmPassword}</p>}

          <div className="input-group">
            <FaPhone />
            <input
              type="tel"
              name="phone"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>
          {fieldErrors.phone && <p className="auth-field-error">{fieldErrors.phone}</p>}

          <div className="input-group">
            <FaLocationDot />
            <input
              type="text"
              name="location"
              placeholder="Location"
              value={formData.location}
              onChange={handleChange}
              required
            />
          </div>
          {fieldErrors.location && <p className="auth-field-error">{fieldErrors.location}</p>}

          <div className="input-group">
            <FaUserTag />
            <select
              name="role"
              value={formData.role}
              onChange={(e) => {
                handleChange(e);
              }}
            >
              <option value="FARMER">Farmer</option>
              <option value="EXPERT">Expert</option>
              <option value="ADMIN">Admin</option>
              <option value="PUBLIC">Public</option>
            </select>
          </div>
          {fieldErrors.role && <p className="auth-field-error">{fieldErrors.role}</p>}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Registering..." : "Register"}
          </button>

          <p className="auth-switch-text">
            Already registered? <Link to="/">Go to login</Link>
          </p>
        </form>
      </div>

      <div className="auth-register-copy">
        <FaLeaf />
        <h3>Grow With Confidence</h3>
        <p>Get trusted guidance, faster query support, and clear farm insights.</p>
      </div>
    </div>
  );
}

export default Register;