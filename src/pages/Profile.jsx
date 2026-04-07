import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { FaUser, FaEnvelope, FaPhone, FaLocationDot, FaShieldHalved, FaPenToSquare, FaCrown } from "react-icons/fa6";

const DEFAULT_USER = {
  name: "User",
  email: "user@example.com",
  role: "Farmer",
  phone: "Not Updated",
  location: "Not Updated",
};

const normalizeEmail = (value) => String(value || "").trim().toLowerCase();

const getStoredUser = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    return user && typeof user === "object" ? user : null;
  } catch {
    return null;
  }
};

const getProfileStore = () => {
  try {
    const profileStore = JSON.parse(localStorage.getItem("farmconnect_profiles") || "{}");
    return profileStore && typeof profileStore === "object" ? profileStore : {};
  } catch {
    return {};
  }
};

const buildDisplayUser = (storedUser, profileStore) => {
  if (!storedUser) {
    return null;
  }

  const emailKey = normalizeEmail(storedUser.email);
  const storedProfile = profileStore[emailKey] || {};

  return {
    ...DEFAULT_USER,
    ...storedProfile,
    ...storedUser,
    name: storedUser.name || storedProfile.name || DEFAULT_USER.name,
    email: storedUser.email || DEFAULT_USER.email,
    role: storedUser.role || storedProfile.role || DEFAULT_USER.role,
    phone: storedUser.phone || storedProfile.phone || DEFAULT_USER.phone,
    location: storedUser.location || storedProfile.location || DEFAULT_USER.location,
  };
};

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadProfile = () => {
    setIsLoading(true);
    setLoadError("");

    try {
      const storedUser = getStoredUser();
      const profileStore = getProfileStore();
      setUser(buildDisplayUser(storedUser, profileStore));
    } catch {
      setLoadError("Could not load profile details. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  if (isLoading) {
    return (
      <div className="dashboard-layout">
        <Sidebar role="User" />
        <div className="dashboard-content">
          <div className="notification-card">Loading profile details...</div>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="dashboard-layout">
        <Sidebar role="User" />
        <div className="dashboard-content">
          <div className="notification-card">
            <p>{loadError}</p>
            <button type="button" className="btn-secondary" onClick={loadProfile}>
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="dashboard-layout">
        <Sidebar role="User" />
        <div className="dashboard-content">
          <div className="notification-card">
            <p>You are not logged in. Please login to view your profile.</p>
            <button type="button" className="btn-secondary" onClick={() => navigate("/")}>Go to Login</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <Sidebar role={user.role} />

      <div className="dashboard-content">
        <div className="page-header">
          <h2>My Profile</h2>
          <p>Manage your account details and keep your profile up to date.</p>
        </div>

        <div className="profile-hero" aria-hidden="true">
          <img
            src="https://images.unsplash.com/photo-1457530378978-8bac673b8062?auto=format&fit=crop&w=1200&q=80"
            alt=""
          />
        </div>

        <div className="profile-container">

          {/* PROFILE DETAILS */}
          <div className="profile-card">
            <h3><FaUser /> Personal Information</h3>

            <p><FaUser /> <strong>Name:</strong> {user.name}</p>
            <p><FaEnvelope /> <strong>Email:</strong> {user.email}</p>
            <p><FaPhone /> <strong>Phone:</strong> {user.phone}</p>
            <p><FaLocationDot /> <strong>Location:</strong> {user.location}</p>
            <p><FaShieldHalved /> <strong>Role:</strong> {user.role}</p>

            <button
              className="edit-btn"
              onClick={() => alert("Edit profile feature coming soon")}
            >
              <FaPenToSquare /> Edit Profile
            </button>
          </div>

          {/* ACCOUNT STATUS */}
          <div className="profile-card">
            <h3><FaCrown /> Account Status</h3>

            <p><strong>Status:</strong> Active</p>
            <p><strong>Membership:</strong> Premium</p>
            <p><strong>Joined:</strong> Jan 2025</p>

            <div className="progress-bar">
              <div className="progress-fill" style={{ width: "80%" }}></div>
            </div>
            <p>Profile Completion: 80%</p>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Profile;