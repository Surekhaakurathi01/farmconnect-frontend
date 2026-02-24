import { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer
} from "recharts";
import { FaChartLine, FaUsers, FaEnvelopeOpenText, FaChartArea, FaLock, FaGear, FaRightFromBracket } from "react-icons/fa6";

const ROUGH_ADMIN_METRICS = {
  totalQueries: 26,
  pendingQueries: 7,
  resolvedQueries: 19
};

function AdminDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [queries, setQueries] = useState([]);

  const [announcements] = useState([
    { id: 1, title: "Monsoon Advisory Released", target: "All Farmers", status: "Published" },
    { id: 2, title: "Expert Onboarding Webinar", target: "Experts", status: "Scheduled" },
    { id: 3, title: "Maintenance Window Notice", target: "All Users", status: "Draft" }
  ]);

  const [users] = useState([
    { id: 1, name: "Farmer User", role: "Farmer", status: "Active" },
    { id: 2, name: "Expert User", role: "Expert", status: "Active" }
  ]);

  const admin = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    const savedQueries = JSON.parse(localStorage.getItem("queries_Farmer")) || [];
    setQueries(Array.isArray(savedQueries) ? savedQueries : []);
  }, []);

  const totalUsers = users.length;
  const activeUsers = users.filter((user) => user.status === "Active").length;
  const inactiveUsers = totalUsers - activeUsers;
  const totalQueries = queries.length;
  const pendingQueries = queries.filter(
    (q) => q.status === "Pending"
  ).length;
  const hasQueryData = totalQueries > 0;
  const displayTotalQueries = hasQueryData ? totalQueries : ROUGH_ADMIN_METRICS.totalQueries;
  const displayPendingQueries = hasQueryData ? pendingQueries : ROUGH_ADMIN_METRICS.pendingQueries;
  const displayResolvedQueries = hasQueryData
    ? Math.max(totalQueries - pendingQueries, 0)
    : ROUGH_ADMIN_METRICS.resolvedQueries;

  const userGrowthData = [
    { month: "Jan", users: 10 },
    { month: "Feb", users: 20 },
    { month: "Mar", users: 35 },
    { month: "Apr", users: 50 }
  ];

  const systemLoadData = [
    { day: "Mon", load: 40 },
    { day: "Tue", load: 60 },
    { day: "Wed", load: 70 },
    { day: "Thu", load: 50 }
  ];

  const menuItem = (key, label, icon) => (
    <li
      className={activeSection === key ? "active-menu" : ""}
      onClick={() => setActiveSection(key)}
    >
      <span className="menu-icon">{icon}</span> {label}
    </li>
  );

  const logout = () => {
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  return (
    <div className="dashboard-layout">

      {/* SIDEBAR */}
      <div className="sidebar">
        <div className="admin-profile">
          <img
            src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
            alt="Admin"
          />
          <h4>{admin?.name || "Admin"}</h4>
          <p>System Administrator</p>
        </div>

        <ul>
          {menuItem("dashboard", "Dashboard", <FaChartLine />)}
          {menuItem("users", "User Management", <FaUsers />)}
          {menuItem("queries", "All Queries", <FaEnvelopeOpenText />)}
          {menuItem("analytics", "Analytics", <FaChartArea />)}
          {menuItem("announcements", "Announcements", "📢")}
          {menuItem("security", "Security Logs", <FaLock />)}
          {menuItem("settings", "System Settings", <FaGear />)}
          <li onClick={logout}>
            <span className="menu-icon"><FaRightFromBracket /></span> Logout
          </li>
        </ul>
      </div>

      {/* CONTENT */}
      <div className="dashboard-content">

        {/* Header Banner */}
        <div className="dashboard-banner">
          <img
            src="https://images.unsplash.com/photo-1521791136064-7986c2920216"
            alt="System"
          />
          <div className="banner-text">
            <h2>Admin Control Center</h2>
            <p>Monitor, manage and optimize the platform efficiently</p>
          </div>
        </div>

        {/* DASHBOARD */}
        {activeSection === "dashboard" && (
          <>
            <div className="stats-row">

              <div className="stat-card">
                <h4>Total Users</h4>
                <p>{totalUsers}</p>
                <span className="growth positive">+12%</span>
              </div>

              <div className="stat-card">
                <h4>Total Queries</h4>
                <p>{displayTotalQueries}</p>
                <span className="growth neutral">+5%</span>
              </div>

              <div className="stat-card">
                <h4>Pending Queries</h4>
                <p>{displayPendingQueries}</p>
                <span className="growth negative">-2%</span>
              </div>

              <div className="stat-card">
                <h4>System Health</h4>
                <p>98%</p>
                <span className="growth positive">Stable</span>
              </div>

            </div>

            {/* Activity Feed */}
            <div className="activity-feed">
              <h3>Recent Activity</h3>
              <ul>
                <li>✔ New farmer registered</li>
                <li>✔ Expert answered a query</li>
                <li>⚠ 2 pending complaints</li>
                <li>✔ System backup completed</li>
              </ul>
            </div>
          </>
        )}

        {/* USER MANAGEMENT */}
        {activeSection === "users" && (
          <>
            <div className="admin-section-header">
              <div>
                <h2>User Management</h2>
                <p className="section-description">Manage user access, roles, and account status.</p>
              </div>
              <div className="admin-user-actions">
                <button className="btn-secondary">Export CSV</button>
                <button className="btn-primary">Add User</button>
              </div>
            </div>

            <div className="admin-user-summary">
              <div className="report-card">
                <h4>Total Users</h4>
                <h3>{totalUsers}</h3>
              </div>
              <div className="report-card">
                <h4>Active</h4>
                <h3>{activeUsers}</h3>
              </div>
              <div className="report-card">
                <h4>Inactive</h4>
                <h3>{inactiveUsers}</h3>
              </div>
            </div>

            <div className="admin-user-table-wrap">
              <table className="modern-table admin-user-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-cell">
                        <div className="user-avatar">{user.name.charAt(0)}</div>
                        <div>
                          <div className="user-name">{user.name}</div>
                          <small className="user-subtext">User ID: {user.id}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`role-pill ${user.role.toLowerCase()}`}>{user.role}</span>
                    </td>
                    <td>
                      <span className={`status-pill ${user.status.toLowerCase()}`}>{user.status}</span>
                    </td>
                    <td>
                      <button className="btn-view">View</button>
                      <button className="btn-disable">Disable</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}

        {/* ALL QUERIES */}
        {activeSection === "queries" && (
          <>
            <h2>All Farmer Queries</h2>

            {queries.length === 0 && (
              <div className="query-card">
                <p>No queries submitted yet.</p>
              </div>
            )}

            {queries.map((q) => (
              <div key={q.id} className="query-card">
                <div className="query-header">
                  <span className={`status ${q.status.toLowerCase()}`}>
                    {q.status}
                  </span>
                  <small>{q.createdAt}</small>
                </div>

                <p><strong>Farmer Query:</strong> {q.question}</p>

                {q.image && (
                  <img
                    src={q.image}
                    alt="Crop issue"
                    className="query-image"
                  />
                )}

                {q.reply && (
                  <div className="reply-box">
                    <p><strong>Expert Reply:</strong> {q.reply}</p>
                  </div>
                )}

                {!q.reply && q.status === "Pending" && (
                  <p className="muted-text">Awaiting expert response...</p>
                )}
              </div>
            ))}
          </>
        )}

        {/* ANALYTICS */}
        {activeSection === "analytics" && (
          <>
            <h2>Platform Analytics</h2>

            <div className="chart-container">

              <div className="chart-box">
                <h4>User Growth</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={userGrowthData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="users" stroke="#4caf50" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-box">
                <h4>System Load</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={systemLoadData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="load" fill="#2e7d32" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

            </div>
          </>
        )}

        {/* SECURITY */}
        {activeSection === "security" && (
          <>
            <h2>Security Logs</h2>
            <div className="profile-card">
              <p>🔒 Last Login: Today 10:30 AM</p>
              <p>🔒 Failed Attempts: 1</p>
              <p>🔒 Active Sessions: 3</p>
            </div>
          </>
        )}

        {/* ANNOUNCEMENTS */}
        {activeSection === "announcements" && (
          <>
            <h2>Announcement Center</h2>
            <div className="report-grid">
              <div className="report-card">
                <h4>Total Notices</h4>
                <h3>{announcements.length}</h3>
              </div>
              <div className="report-card">
                <h4>Published</h4>
                <h3>{announcements.filter((item) => item.status === "Published").length}</h3>
              </div>
              <div className="report-card">
                <h4>Scheduled</h4>
                <h3>{announcements.filter((item) => item.status === "Scheduled").length}</h3>
              </div>
              <div className="report-card">
                <h4>Drafts</h4>
                <h3>{announcements.filter((item) => item.status === "Draft").length}</h3>
              </div>
            </div>

            <table className="modern-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Target Audience</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {announcements.map((item) => (
                  <tr key={item.id}>
                    <td>{item.title}</td>
                    <td>{item.target}</td>
                    <td>{item.status}</td>
                    <td>
                      <button className="btn-view">Preview</button>
                      <button className="btn-secondary">Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* SETTINGS */}
        {activeSection === "settings" && (
          <>
            <h2>System Settings</h2>
            <div className="profile-card">
              <p>✔ Maintenance Mode: OFF</p>
              <p>✔ Notification System: Enabled</p>
              <p>✔ Chat Service: Active</p>
              <p>✔ Server Status: Running</p>
              <button className="btn-warning">Enable Maintenance Mode</button>
            </div>
          </>
        )}

      </div>
    </div>
  );
}

export default AdminDashboard;