import Sidebar from "../components/Sidebar";
import { FaUser, FaEnvelope, FaPhone, FaLocationDot, FaShieldHalved, FaPenToSquare, FaCrown } from "react-icons/fa6";

function Profile() {
  const user = JSON.parse(localStorage.getItem("user")) || {
    name: "User",
    email: "user@example.com",
    role: "Farmer",
    phone: "Not Updated",
    location: "Not Updated"
  };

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