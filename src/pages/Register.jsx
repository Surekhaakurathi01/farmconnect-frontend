import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { FaUser, FaEnvelope, FaLock, FaLeaf } from "react-icons/fa6";
import { FaUserTag } from "react-icons/fa6";
import { registerUser } from "../services/authService";

function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("FARMER");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [location, setLocation] = useState("");
  const [farmSize, setFarmSize] = useState("");
  const [cropTypes, setCropTypes] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [qualification, setQualification] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim() || !email.trim() || !password) {
      setError("Please fill all fields.");
      return;
    }

    if (role === "FARMER") {
      if (!location.trim() || !farmSize.trim() || !cropTypes.trim()) {
        setError("For Farmer registration, please fill location, farm size and crop types.");
        return;
      }
    }

    if (role === "EXPERT") {
      if (!specialization.trim() || !experienceYears.trim() || !qualification.trim()) {
        setError("For Expert registration, please fill specialization, experience and qualification.");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const profile =
        role === "FARMER"
          ? {
              location: location.trim(),
              farmSize: farmSize.trim(),
              cropTypes: cropTypes.trim()
            }
          : role === "EXPERT"
            ? {
                specialization: specialization.trim(),
                experienceYears: experienceYears.trim(),
                qualification: qualification.trim()
              }
            : {};

      await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        profile
      });

      const emailKey = email.trim().toLowerCase();
      const profileStore = JSON.parse(localStorage.getItem("farmconnect_profiles") || "{}");
      profileStore[emailKey] = {
        name: name.trim(),
        role,
        ...profile
      };
      localStorage.setItem("farmconnect_profiles", JSON.stringify(profileStore));

      setSuccess("Registered successfully. Please login.");
      setTimeout(() => navigate("/"), 800);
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
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <FaEnvelope />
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
            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setError("");
              }}
            >
              <option value="FARMER">Farmer</option>
              <option value="EXPERT">Expert</option>
              <option value="ADMIN">Admin</option>
              <option value="PUBLIC">Public</option>
            </select>
          </div>

          {role === "FARMER" && (
            <>
              <div className="input-group">
                <FaLeaf />
                <input
                  type="text"
                  placeholder="Farm Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <FaLeaf />
                <input
                  type="text"
                  placeholder="Farm Size (e.g., 5 Acres)"
                  value={farmSize}
                  onChange={(e) => setFarmSize(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <FaLeaf />
                <input
                  type="text"
                  placeholder="Crop Types (e.g., Rice, Tomato)"
                  value={cropTypes}
                  onChange={(e) => setCropTypes(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          {role === "EXPERT" && (
            <>
              <div className="input-group">
                <FaLeaf />
                <input
                  type="text"
                  placeholder="Specialization"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <FaLeaf />
                <input
                  type="number"
                  min="0"
                  placeholder="Experience (Years)"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <FaLeaf />
                <input
                  type="text"
                  placeholder="Qualification"
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  required
                />
              </div>
            </>
          )}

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