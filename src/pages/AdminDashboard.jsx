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
import {
  createAnnouncement,
  deleteAdminAdviceRequest,
  deleteAdminProduct,
  deleteUser,
  exportUsersToCSV,
  fetchAdminAdviceRequests,
  fetchAdminMetrics,
  fetchAdminProducts,
  fetchAnnouncements,
  fetchUserById,
  fetchPlatformUsers,
  updateUserStatus,
} from "../services/adminService";
import { getStoredToken, persistAuthSession } from "../services/apiClient";

const ROUGH_ADMIN_METRICS = {
  totalQueries: 26,
  pendingQueries: 7,
  resolvedQueries: 19
};

function AdminDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [adviceRequests, setAdviceRequests] = useState([]);
  const [isAdviceLoading, setIsAdviceLoading] = useState(true);
  const [adviceLoadError, setAdviceLoadError] = useState("");
  const [products, setProducts] = useState([]);
  const [isProductsLoading, setIsProductsLoading] = useState(true);
  const [productsLoadError, setProductsLoadError] = useState("");
  const [isDeletingAdviceId, setIsDeletingAdviceId] = useState(null);
  const [isDeletingProductId, setIsDeletingProductId] = useState(null);

  const [users, setUsers] = useState([]);
  const [isUsersLoading, setIsUsersLoading] = useState(true);
  const [usersLoadError, setUsersLoadError] = useState("");
  const [isUpdatingUser, setIsUpdatingUser] = useState(null);

  const [announcements, setAnnouncements] = useState([]);
  const [isAnnouncementsLoading, setIsAnnouncementsLoading] = useState(true);
  const [announcementsLoadError, setAnnouncementsLoadError] = useState("");
  const [isPostingAnnouncement, setIsPostingAnnouncement] = useState(false);
  const [newAnnouncementTitle, setNewAnnouncementTitle] = useState("");
  const [newAnnouncementTarget, setNewAnnouncementTarget] = useState("All Users");
  const [newAnnouncementStatus, setNewAnnouncementStatus] = useState("Draft");

  const [metrics, setMetrics] = useState({
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    totalQueries: 0,
    pendingQueries: 0,
    resolvedQueries: 0
  });
  const [isMetricsLoading, setIsMetricsLoading] = useState(true);

  const [adminProfile, setAdminProfile] = useState(() => JSON.parse(localStorage.getItem("user") || "null") || null);

  const syncAdminProfile = (nextProfile) => {
    if (!nextProfile) {
      return;
    }

    setAdminProfile(nextProfile);
    persistAuthSession({ user: nextProfile, token: getStoredToken() });
  };

  const loadAdminProfile = async () => {
    const currentUser = JSON.parse(localStorage.getItem("user") || "null") || null;
    if (!currentUser) {
      setAdminProfile(null);
      return;
    }

    syncAdminProfile(currentUser);

    if (!currentUser.id) {
      return;
    }

    try {
      const dbUser = await fetchUserById(currentUser.id);
      if (!dbUser) {
        return;
      }
      const normalized = {
        ...currentUser,
        ...dbUser,
        id: dbUser.id || currentUser.id,
        name: dbUser.name || dbUser.fullName || currentUser.name,
        email: dbUser.email || currentUser.email,
        role: dbUser.role || currentUser.role || "ADMIN",
        phone: dbUser.phone || currentUser.phone,
        location: dbUser.location || currentUser.location,
      };
      syncAdminProfile(normalized);
    } catch {
      // Keep current local admin profile if backend fetch fails.
    }
  };

  const loadAdviceRequests = async () => {
    setIsAdviceLoading(true);
    setAdviceLoadError("");
    try {
      const loadedAdvice = await fetchAdminAdviceRequests();
      setAdviceRequests(Array.isArray(loadedAdvice) ? loadedAdvice : []);
    } catch (error) {
      setAdviceLoadError(error?.response?.data?.message || error?.message || "Could not load advice requests");
    } finally {
      setIsAdviceLoading(false);
    }
  };

  const loadProducts = async () => {
    setIsProductsLoading(true);
    setProductsLoadError("");
    try {
      const loadedProducts = await fetchAdminProducts();
      setProducts(Array.isArray(loadedProducts) ? loadedProducts : []);
    } catch (error) {
      setProductsLoadError(error?.response?.data?.message || error?.message || "Could not load products");
    } finally {
      setIsProductsLoading(false);
    }
  };

  const loadUsers = async () => {
    setIsUsersLoading(true);
    setUsersLoadError("");
    try {
      const loadedUsers = await fetchPlatformUsers();
      setUsers(Array.isArray(loadedUsers) ? loadedUsers : []);
    } catch (error) {
      setUsersLoadError(error?.response?.data?.message || error?.message || "Could not load users");
    } finally {
      setIsUsersLoading(false);
    }
  };

  const loadAnnouncements = async () => {
    setIsAnnouncementsLoading(true);
    setAnnouncementsLoadError("");
    try {
      const defaultAnnouncements = [
        { id: 1, title: "Monsoon Advisory Released", target: "All Farmers", status: "Published" },
        { id: 2, title: "Expert Onboarding Webinar", target: "Experts", status: "Scheduled" },
        { id: 3, title: "Maintenance Window Notice", target: "All Users", status: "Draft" }
      ];
      const loadedAnnouncements = await fetchAnnouncements(defaultAnnouncements);
      setAnnouncements(Array.isArray(loadedAnnouncements) ? loadedAnnouncements : defaultAnnouncements);
    } catch (error) {
      setAnnouncementsLoadError(error?.response?.data?.message || error?.message || "Could not load announcements");
    } finally {
      setIsAnnouncementsLoading(false);
    }
  };

  const loadMetrics = async () => {
    setIsMetricsLoading(true);
    try {
      const ROUGH_ADMIN_METRICS = {
        totalQueries: 26,
        pendingQueries: 7,
        resolvedQueries: 19
      };
      const loadedMetrics = await fetchAdminMetrics(ROUGH_ADMIN_METRICS);
      setMetrics(loadedMetrics);
    } catch (error) {
      console.warn("Failed to load metrics:", error);
    } finally {
      setIsMetricsLoading(false);
    }
  };

  useEffect(() => {
    loadAdminProfile();
    loadAdviceRequests();
    loadUsers();
    loadProducts();
    loadAnnouncements();
    loadMetrics();
  }, []);

  useEffect(() => {
    const onFocus = () => {
      loadAdminProfile();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const totalUsers = users.length;
  const activeUsers = users.filter((user) => String(user.status || "ACTIVE").toUpperCase() === "ACTIVE").length;
  const inactiveUsers = totalUsers - activeUsers;
  const totalQueries = adviceRequests.length;
  const pendingQueries = adviceRequests.filter(
    (q) => String(q.status || "PENDING").toUpperCase() === "PENDING"
  ).length;
  const hasQueryData = totalQueries > 0;
  
  // Use loaded metrics if available, otherwise calculate from data
  const displayTotalUsers = metrics.totalUsers > 0 ? metrics.totalUsers : totalUsers;
  const displayActiveUsers = metrics.activeUsers > 0 ? metrics.activeUsers : activeUsers;
  const displayTotalQueries = hasQueryData ? totalQueries : metrics.totalQueries;
  const displayPendingQueries = hasQueryData ? pendingQueries : metrics.pendingQueries;
  const displayResolvedQueries = hasQueryData
    ? Math.max(totalQueries - pendingQueries, 0)
    : metrics.resolvedQueries;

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
    localStorage.removeItem("token");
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
          <h4>{adminProfile?.name || "Admin"}</h4>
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
                <p>{displayTotalUsers}</p>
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
                <button
                  className="btn-secondary"
                  onClick={async () => {
                    const csv = await exportUsersToCSV(users);
                    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = "farmconnect-users.csv";
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);
                  }}
                >
                  Export CSV
                </button>
              </div>
            </div>

            <div className="admin-user-summary">
              <div className="report-card">
                <h4>Total Users</h4>
                <h3>{displayTotalUsers}</h3>
              </div>
              <div className="report-card">
                <h4>Active</h4>
                <h3>{displayActiveUsers}</h3>
              </div>
              <div className="report-card">
                <h4>Inactive</h4>
                <h3>{inactiveUsers}</h3>
              </div>
            </div>

            {isUsersLoading && (
              <div className="notification-card">
                <p>Loading users...</p>
              </div>
            )}

            {usersLoadError && !isUsersLoading && (
              <div className="notification-card" style={{borderLeft: "4px solid #ff6b6b"}}>
                <p>{usersLoadError}</p>
                <button onClick={loadUsers} className="btn-secondary">Retry</button>
              </div>
            )}

            {!isUsersLoading && (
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
                      <span className={`role-pill ${String(user.role).toLowerCase()}`}>{user.role}</span>
                    </td>
                    <td>
                      <span className={`status-pill ${String(user.status).toLowerCase()}`}>{user.status}</span>
                    </td>
                    <td>
                      <button 
                        className="btn-disable" 
                        disabled={isUpdatingUser === user.id}
                        onClick={async () => {
                          setIsUpdatingUser(user.id);
                          try {
                            const newStatus = String(user.status).toUpperCase() === "ACTIVE" ? "INACTIVE" : "ACTIVE";
                            const result = await updateUserStatus(user.id, newStatus);
                            if (result.success) {
                              setUsers(result.updatedUsers);
                            }
                          } catch (error) {
                            alert("Failed to update user status");
                          } finally {
                            setIsUpdatingUser(null);
                          }
                        }}
                      >
                        {isUpdatingUser === user.id
                          ? "Updating..."
                          : String(user.status).toUpperCase() === "ACTIVE"
                            ? "Disable"
                            : "Enable"}
                      </button>
                      <button
                        className="btn-disable"
                        disabled={isUpdatingUser === user.id}
                        onClick={async () => {
                          setIsUpdatingUser(user.id);
                          try {
                            await deleteUser(user.id);
                            setUsers((prev) => prev.filter((item) => item.id !== user.id));
                          } catch (error) {
                            alert("Failed to delete user");
                          } finally {
                            setIsUpdatingUser(null);
                          }
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
            )}
          </>
        )}

        {/* ALL QUERIES */}
        {activeSection === "queries" && (
          <>
            <h2>Advice Requests Management</h2>

            {isAdviceLoading && (
              <div className="notification-card">
                <p>Loading advice requests...</p>
              </div>
            )}

            {adviceLoadError && !isAdviceLoading && (
              <div className="notification-card" style={{borderLeft: "4px solid #ff6b6b"}}>
                <p>{adviceLoadError}</p>
                <button onClick={loadAdviceRequests} className="btn-secondary">Retry</button>
              </div>
            )}

            {!isAdviceLoading && adviceRequests.length === 0 && (
              <div className="query-card">
                <p>No advice requests found.</p>
              </div>
            )}

            {adviceRequests.map((q) => (
              <div key={q.id} className="query-card">
                <div className="query-header">
                  <span className={`status ${String(q.status || "PENDING").toLowerCase()}`}>
                    {q.status}
                  </span>
                  <small>{q.createdAt}</small>
                </div>

                <p><strong>Farmer Query:</strong> {q.question || "No question text"}</p>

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

                {!q.reply && String(q.status || "PENDING").toUpperCase() === "PENDING" && (
                  <p className="muted-text">Awaiting expert response...</p>
                )}

                <button
                  type="button"
                  className="btn-disable"
                  disabled={isDeletingAdviceId === q.id}
                  onClick={async () => {
                    setIsDeletingAdviceId(q.id);
                    try {
                      await deleteAdminAdviceRequest(q.id);
                      setAdviceRequests((prev) => prev.filter((item) => item.id !== q.id));
                    } catch (error) {
                      alert(error?.message || "Failed to delete advice request");
                    } finally {
                      setIsDeletingAdviceId(null);
                    }
                  }}
                >
                  {isDeletingAdviceId === q.id ? "Deleting..." : "Delete Request"}
                </button>
              </div>
            ))}

            <h2>Products Management</h2>

            {isProductsLoading && (
              <div className="notification-card">
                <p>Loading products...</p>
              </div>
            )}

            {productsLoadError && !isProductsLoading && (
              <div className="notification-card" style={{borderLeft: "4px solid #ff6b6b"}}>
                <p>{productsLoadError}</p>
                <button onClick={loadProducts} className="btn-secondary">Retry</button>
              </div>
            )}

            {!isProductsLoading && products.length === 0 && (
              <div className="query-card">
                <p>No products found.</p>
              </div>
            )}

            {!isProductsLoading && products.length > 0 && (
              <div className="admin-user-table-wrap">
                <table className="modern-table admin-user-table">
                  <thead>
                    <tr>
                      <th>Crop</th>
                      <th>Seller</th>
                      <th>Quantity</th>
                      <th>Price</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id}>
                        <td>{product.cropName}</td>
                        <td>{product.seller}</td>
                        <td>{product.quantity}</td>
                        <td>{product.pricePerUnit}</td>
                        <td>
                          <button
                            className="btn-disable"
                            disabled={isDeletingProductId === product.id}
                            onClick={async () => {
                              setIsDeletingProductId(product.id);
                              try {
                                await deleteAdminProduct(product.id);
                                setProducts((prev) => prev.filter((item) => item.id !== product.id));
                              } catch (error) {
                                alert(error?.message || "Failed to delete product");
                              } finally {
                                setIsDeletingProductId(null);
                              }
                            }}
                          >
                            {isDeletingProductId === product.id ? "Deleting..." : "Delete Product"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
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

            {/* Create Announcement Form */}
            <div className="suggestion-add-card">
              <h3>📢 Post New Announcement</h3>
              <form onSubmit={async (e) => {
                e.preventDefault();
                if (!newAnnouncementTitle.trim()) {
                  alert("Please enter announcement title");
                  return;
                }
                setIsPostingAnnouncement(true);
                try {
                  const result = await createAnnouncement({
                    title: newAnnouncementTitle,
                    target: newAnnouncementTarget,
                    status: newAnnouncementStatus
                  });
                  if (result.success) {
                    setAnnouncements(result.allAnnouncements);
                    setNewAnnouncementTitle("");
                    setNewAnnouncementTarget("All Users");
                    setNewAnnouncementStatus("Draft");
                  } else {
                    alert("Failed to create announcement");
                  }
                } catch (error) {
                  alert(error?.message || "Error creating announcement");
                } finally {
                  setIsPostingAnnouncement(false);
                }
              }} className="suggestion-form">
                <div className="form-row">
                  <label>
                    Title
                    <input
                      type="text"
                      placeholder="E.g., System Maintenance Window"
                      value={newAnnouncementTitle}
                      onChange={(e) => setNewAnnouncementTitle(e.target.value)}
                      required
                      disabled={isPostingAnnouncement}
                    />
                  </label>
                  
                  <label>
                    Target Audience
                    <select
                      value={newAnnouncementTarget}
                      onChange={(e) => setNewAnnouncementTarget(e.target.value)}
                      disabled={isPostingAnnouncement}
                    >
                      <option>All Users</option>
                      <option>All Farmers</option>
                      <option>Experts</option>
                      <option>Admins</option>
                    </select>
                  </label>

                  <label>
                    Status
                    <select
                      value={newAnnouncementStatus}
                      onChange={(e) => setNewAnnouncementStatus(e.target.value)}
                      disabled={isPostingAnnouncement}
                    >
                      <option>Draft</option>
                      <option>Scheduled</option>
                      <option>Published</option>
                    </select>
                  </label>
                </div>

                <button type="submit" className="btn-primary" disabled={isPostingAnnouncement}>
                  {isPostingAnnouncement ? "📤 Posting..." : "📤 Post Announcement"}
                </button>
              </form>
            </div>

            {isAnnouncementsLoading && (
              <div className="notification-card">
                <p>Loading announcements...</p>
              </div>
            )}

            {announcementsLoadError && !isAnnouncementsLoading && (
              <div className="notification-card" style={{borderLeft: "4px solid #ff6b6b"}}>
                <p>{announcementsLoadError}</p>
                <button onClick={loadAnnouncements} className="btn-secondary">Retry</button>
              </div>
            )}

            {!isAnnouncementsLoading && (
            <>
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