import { useState, useEffect } from "react";
import { FaChartLine, FaEnvelopeOpenText, FaFileLines, FaUser, FaBell, FaRightFromBracket, FaLightbulb } from "react-icons/fa6";
import { deleteExpertQuery, fetchExpertOwnAdvice, fetchExpertQueries, fetchExpertSuggestions, submitQueryReply, createExpertSuggestion, updateSuggestionLikes } from "../services/expertQueryService";

const DASHBOARD_VIEWS = ["All Queries", "Pending Focus", "Replied Focus"];
const CHART_METRICS = [
  { label: "Total Queries", value: "total" },
  { label: "Pending Queries", value: "pending" },
  { label: "Resolved Queries", value: "replied" },
  { label: "High Priority", value: "highPriority" }
];
const CHART_WINDOWS = [
  { label: "Last 7 Days", value: 7 },
  { label: "Last 14 Days", value: 14 },
  { label: "Last 30 Days", value: 30 }
];
const REPORT_PERIODS = ["Last 7 Days", "Last 30 Days", "All Time"];
const REPORT_VIEWS = ["Summary", "Category Breakdown", "Priority Breakdown"];
const EXPERT_REPLY_TEMPLATES = [
  {
    id: "initial-check",
    label: "Initial Check",
    text: "Please share clear close-up images of affected leaves and mention irrigation schedule for the last 5 days."
  },
  {
    id: "treatment-step",
    label: "Treatment Step",
    text: "Remove severely affected leaves, apply recommended treatment in evening, and monitor changes for 48 hours."
  },
  {
    id: "follow-up",
    label: "Follow-up Plan",
    text: "Thanks for the update. Continue current plan for 3 days and share one more image for reassessment."
  }
];
const ROUGH_EXPERT_METRICS = {
  total: 18,
  pending: 5,
  replied: 13,
  highPriority: 4,
  responseRate: 72
};

const ROUGH_EXPERT_SERVICE = {
  avgResponseHours: 6.5,
  activeFarmers: 14,
  tipsPublished: 9
};

const DEFAULT_EXPERT_SUGGESTIONS = [
  {
    id: 1,
    title: "Early Morning Spraying",
    category: "Pest Control",
    suggestion: "Always spray pesticides or fungicides early in the morning (6-8 AM) or late evening (5-7 PM) when temperature is lower and wind speed is minimal. This ensures better coverage and prevents leaf burn.",
    expert: "Dr. Priya Sharma",
    date: "2026-02-20",
    likes: 45
  },
  {
    id: 2,
    title: "Soil Testing Before Fertilizer",
    category: "Soil Health",
    suggestion: "Conduct soil testing every 6 months to determine exact NPK requirements. Blindly applying fertilizers can lead to nutrient imbalance and reduce crop yield. A simple soil test can save 20-30% fertilizer cost.",
    expert: "Dr. Arjun Reddy",
    date: "2026-02-18",
    likes: 67
  },
  {
    id: 3,
    title: "Drip Irrigation Maintenance",
    category: "Irrigation",
    suggestion: "Check drip emitters weekly for clogging. Flush lateral pipes every 15 days. Use filtered water and maintain proper pressure (1-1.5 bar). Clean lateral lines can improve water efficiency by 25%.",
    expert: "Dr. Sana Qureshi",
    date: "2026-02-15",
    likes: 52
  },
  {
    id: 4,
    title: "Crop Rotation Benefits",
    category: "Fertilizer Guidance",
    suggestion: "Practice crop rotation between legumes and cereals. Growing pulses after rice or wheat naturally adds nitrogen to soil, reducing fertilizer dependency. Alternate deep-rooted and shallow-rooted crops for balanced soil health.",
    expert: "Dr. Meera Nair",
    date: "2026-02-12",
    likes: 38
  },
  {
    id: 5,
    title: "Yellow Leaf Diagnosis",
    category: "Crop Disease",
    suggestion: "Yellow leaves can indicate nitrogen deficiency, overwatering, or root rot. Check soil moisture first. If soil is wet, reduce watering. If dry, apply urea (20kg/acre) with proper irrigation. Monitor for 3-4 days before taking further action.",
    expert: "Dr. Vikram Chauhan",
    date: "2026-02-10",
    likes: 81
  }
];

const getRegisteredProfilesStore = () => {
  try {
    return JSON.parse(localStorage.getItem("farmconnect_profiles") || "{}");
  } catch {
    return {};
  }
};

const buildExpertProfile = (loggedInUser) => {
  const email = String(loggedInUser?.email || "").toLowerCase();
  const profileStore = getRegisteredProfilesStore();
  const registeredProfile = profileStore[email] || {};

  return {
    id: loggedInUser?.id || email || "expert",
    name: loggedInUser?.name || registeredProfile.name || "Expert",
    email: loggedInUser?.email || "",
    phone: loggedInUser?.phone || registeredProfile.phone || "Not provided",
    specialization: registeredProfile.specialization || "Not provided",
    experience: registeredProfile.experienceYears ? `${registeredProfile.experienceYears} Years` : "Not provided",
    education: registeredProfile.qualification || "Not provided",
    location: registeredProfile.location || loggedInUser?.location || "Not provided",
    rating: 0,
    languages: registeredProfile.languages || "Not provided",
    joinedDate: "Registered User",
    certifications: Array.isArray(registeredProfile.certifications) ? registeredProfile.certifications : [],
    expertise: Array.isArray(registeredProfile.expertise) ? registeredProfile.expertise : [],
    avatar: "https://i.pravatar.cc/150?img=47",
  };
};

function ExpertDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [queries, setQueries] = useState([]);
  const [isQueryLoading, setIsQueryLoading] = useState(true);
  const [queryLoadError, setQueryLoadError] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [dashboardView, setDashboardView] = useState(DASHBOARD_VIEWS[0]);
  const [dashboardSearch, setDashboardSearch] = useState("");
  const [dashboardStatusFilter, setDashboardStatusFilter] = useState("All");
  const [chartMetric, setChartMetric] = useState(CHART_METRICS[0].value);
  const [chartWindow, setChartWindow] = useState(CHART_WINDOWS[0].value);
  const [liveChartEnabled, setLiveChartEnabled] = useState(true);
  const [liveTick, setLiveTick] = useState(0);
  const [reportPeriod, setReportPeriod] = useState(REPORT_PERIODS[1]);
  const [reportView, setReportView] = useState(REPORT_VIEWS[0]);
  const [reportSort, setReportSort] = useState("Highest First");
  const [queryStatusFilter, setQueryStatusFilter] = useState("All");
  const [queryCategoryFilter, setQueryCategoryFilter] = useState("All");
  const [queryPriorityFilter, setQueryPriorityFilter] = useState("All");
  const [replyDraftById, setReplyDraftById] = useState({});
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editedProfile, setEditedProfile] = useState({});
  const [suggestions, setSuggestions] = useState([]);
  const [isSuggestionsLoading, setIsSuggestionsLoading] = useState(true);
  const [suggestionsLoadError, setSuggestionsLoadError] = useState("");
  const [isPostingSuggestion, setIsPostingSuggestion] = useState(false);
  const [newSuggestionTitle, setNewSuggestionTitle] = useState("");
  const [newSuggestionCategory, setNewSuggestionCategory] = useState("Pest Control");
  const [newSuggestionText, setNewSuggestionText] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const [replyingQueryId, setReplyingQueryId] = useState(null);
  const [isDeletingQueryId, setIsDeletingQueryId] = useState(null);
  const [ownAdviceHistory, setOwnAdviceHistory] = useState([]);

  const loggedInUser = JSON.parse(localStorage.getItem("user") || "null") || {};

  const expertProfile = buildExpertProfile(loggedInUser);

  const loadQueries = async () => {
    setIsQueryLoading(true);
    setQueryLoadError("");
    try {
      const loadedQueries = await fetchExpertQueries();
      setQueries(Array.isArray(loadedQueries) ? loadedQueries : []);
    } catch (error) {
      setQueryLoadError(error?.response?.data?.message || error?.message || "Could not load queries");
    } finally {
      setIsQueryLoading(false);
    }
  };

  useEffect(() => {
    loadQueries();
  }, []);

  const loadOwnAdvice = async () => {
    if (!loggedInUser.id) {
      setOwnAdviceHistory([]);
      return;
    }

    try {
      const history = await fetchExpertOwnAdvice(loggedInUser.id);
      setOwnAdviceHistory(Array.isArray(history) ? history : []);
    } catch {
      setOwnAdviceHistory([]);
    }
  };

  useEffect(() => {
    loadOwnAdvice();
  }, []);

  const loadSuggestions = async () => {
    setIsSuggestionsLoading(true);
    setSuggestionsLoadError("");
    try {
      const loadedSuggestions = await fetchExpertSuggestions(DEFAULT_EXPERT_SUGGESTIONS);
      setSuggestions(Array.isArray(loadedSuggestions) ? loadedSuggestions : []);
    } catch (error) {
      setSuggestionsLoadError(error?.response?.data?.message || error?.message || "Could not load suggestions");
    } finally {
      setIsSuggestionsLoading(false);
    }
  };

  useEffect(() => {
    loadSuggestions();
  }, []);

  useEffect(() => {
    if (!liveChartEnabled) {
      return undefined;
    }

    const intervalId = setInterval(() => {
      setLiveTick((prev) => prev + 1);
    }, 4000);

    return () => clearInterval(intervalId);
  }, [liveChartEnabled]);

  // Generate notifications dynamically from pending queries
  const notifications = queries
    .filter(q => q.status === "Pending")
    .map(q => ({
      id: q.id,
      message: `New query from farmer: "${q.question.substring(0, 40)}..."`
    }));

  const queryCategories = [
    "All",
    ...new Set(queries.map((query) => query.category).filter(Boolean))
  ];

  const expertFilteredQueries = queries.filter((query) => {
    if (queryStatusFilter !== "All" && query.status !== queryStatusFilter) {
      return false;
    }
    if (queryCategoryFilter !== "All" && (query.category || "General") !== queryCategoryFilter) {
      return false;
    }
    if (queryPriorityFilter !== "All" && (query.priority || "Medium") !== queryPriorityFilter) {
      return false;
    }
    return true;
  });

  const applyTemplateToQuery = (queryId, text) => {
    setReplyDraftById((prev) => ({
      ...prev,
      [queryId]: text
    }));
  };

  const replyToQuery = async (id, replyText) => {
    if (!replyText || replyText.trim() === "") return;
    setIsReplying(true);
    setReplyingQueryId(id);
    try {
      const result = await submitQueryReply(id, replyText);
      if (result.success) {
        setQueries(result.updatedQueries);
        loadOwnAdvice();
      } else {
        alert(result?.message || "Failed to submit reply. Please try again.");
      }
    } catch (error) {
      alert(error?.message || "Error submitting reply. Please try again.");
    } finally {
      setIsReplying(false);
      setReplyingQueryId(null);
    }
  };

  const removeQuery = async (id) => {
    setIsDeletingQueryId(id);
    try {
      const result = await deleteExpertQuery(id);
      if (result.success) {
        setQueries(result.updatedQueries);
      }
    } catch (error) {
      alert(error?.message || "Could not delete request.");
    } finally {
      setIsDeletingQueryId(null);
    }
  };

  const openEditProfile = () => {
    setEditedProfile({
      name: expertProfile.name,
      email: expertProfile.email,
      phone: expertProfile.phone,
      specialization: expertProfile.specialization,
      location: expertProfile.location
    });
    setIsEditingProfile(true);
  };

  const saveEditedProfile = () => {
    // In real app, this would send to backend
    // For demo purposes, we'll just close modal
    setIsEditingProfile(false);
    setTimeout(() => alert("Profile updated successfully!"), 100);
  };

  const cancelEditProfile = () => {
    setIsEditingProfile(false);
    setEditedProfile({});
  };

  const addSuggestion = async (e) => {
    e.preventDefault();
    
    if (!newSuggestionTitle.trim() || !newSuggestionText.trim()) {
      alert("Please fill in both title and suggestion text");
      return;
    }

    setIsPostingSuggestion(true);
    try {
      const result = await createExpertSuggestion(
        {
          title: newSuggestionTitle,
          category: newSuggestionCategory,
          suggestion: newSuggestionText
        },
        expertProfile.name
      );
      if (result.success) {
        setSuggestions(result.allSuggestions);
        // Reset form
        setNewSuggestionTitle("");
        setNewSuggestionText("");
        setNewSuggestionCategory("Pest Control");
      } else {
        alert("Failed to post suggestion. Please try again.");
      }
    } catch (error) {
      alert(error?.message || "Error posting suggestion. Please try again.");
    } finally {
      setIsPostingSuggestion(false);
    }
  };

  const likeSuggestion = async (id) => {
    try {
      const result = await updateSuggestionLikes(id, 1);
      if (result.success) {
        setSuggestions(result.updatedSuggestions);
      }
    } catch (error) {
      console.error("Error liking suggestion:", error);
    }
  };

  const totalQueries = queries.length;
  const pendingQueries = queries.filter(q => q.status === "Pending").length;
  const repliedQueries = queries.filter(q => q.status === "Replied").length;
  const highPriorityQueries = queries.filter(
    (query) => query.priority === "High" || query.priority === "Urgent"
  ).length;
  const hasQueryData = totalQueries > 0;

  const displayTotalQueries = hasQueryData ? totalQueries : ROUGH_EXPERT_METRICS.total;
  const displayPendingQueries = hasQueryData ? pendingQueries : ROUGH_EXPERT_METRICS.pending;
  const displayRepliedQueries = hasQueryData ? repliedQueries : ROUGH_EXPERT_METRICS.replied;
  const displayHighPriorityQueries = hasQueryData
    ? highPriorityQueries
    : ROUGH_EXPERT_METRICS.highPriority;
  const displayResponseRate = hasQueryData
    ? Math.round((repliedQueries / totalQueries) * 100)
    : ROUGH_EXPERT_METRICS.responseRate;
  const displayTipsPublished = suggestions.length > 0
    ? suggestions.length
    : ROUGH_EXPERT_SERVICE.tipsPublished;

  const dashboardFilteredQueries = queries
    .filter((query) => {
      if (dashboardView === "Pending Focus") {
        return query.status === "Pending";
      }
      if (dashboardView === "Replied Focus") {
        return query.status === "Replied";
      }
      return true;
    })
    .filter((query) => {
      if (dashboardStatusFilter === "All") {
        return true;
      }
      return query.status === dashboardStatusFilter;
    })
    .filter((query) => {
      if (!dashboardSearch.trim()) {
        return true;
      }
      const search = dashboardSearch.toLowerCase();
      return (
        (query.question || "").toLowerCase().includes(search) ||
        (query.category || "").toLowerCase().includes(search) ||
        (query.priority || "").toLowerCase().includes(search)
      );
    });

  const buildTrendData = () => {
    const dayCount = Number(chartWindow);
    const points = [];

    if (!hasQueryData) {
      const baseByMetric = {
        total: 6,
        pending: 2,
        replied: 4,
        highPriority: 1
      };
      const base = baseByMetric[chartMetric] || 3;
      for (let offset = dayCount - 1; offset >= 0; offset -= 1) {
        const day = new Date();
        day.setDate(day.getDate() - offset);
        points.push({
          label: day.toLocaleDateString([], { month: "short", day: "numeric" }),
          value: base + ((offset + liveTick) % 3)
        });
      }
      return points;
    }

    for (let offset = dayCount - 1; offset >= 0; offset -= 1) {
      const day = new Date();
      day.setHours(0, 0, 0, 0);
      day.setDate(day.getDate() - offset);

      const dayLabel = day.toLocaleDateString([], { month: "short", day: "numeric" });
      const dayQueries = queries.filter((query) => {
        const createdDate = new Date(query.createdAt);
        if (Number.isNaN(createdDate.getTime())) {
          return false;
        }
        createdDate.setHours(0, 0, 0, 0);
        return createdDate.getTime() === day.getTime();
      });

      let count = dayQueries.length;

      if (chartMetric === "pending") {
        count = dayQueries.filter((query) => query.status === "Pending").length;
      } else if (chartMetric === "replied") {
        count = dayQueries.filter((query) => query.status === "Replied").length;
      } else if (chartMetric === "highPriority") {
        count = dayQueries.filter(
          (query) => query.priority === "High" || query.priority === "Urgent"
        ).length;
      }

      points.push({ label: dayLabel, value: count });
    }

    if (liveChartEnabled && points.length > 0) {
      const lastIndex = points.length - 1;
      const pulse = liveTick % 2;
      points[lastIndex] = {
        ...points[lastIndex],
        value: points[lastIndex].value + pulse
      };
    }

    return points;
  };

  const trendData = buildTrendData();
  const maxTrendValue = Math.max(...trendData.map((point) => point.value), 1);

  const reportFilteredQueries = queries.filter((query) => {
    if (reportPeriod === "All Time") {
      return true;
    }

    const createdDate = new Date(query.createdAt);
    if (Number.isNaN(createdDate.getTime())) {
      return false;
    }

    const now = new Date();
    const dayDiff = Math.floor((now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
    if (reportPeriod === "Last 7 Days") {
      return dayDiff <= 7;
    }
    return dayDiff <= 30;
  });

  const categoryBreakdownMap = reportFilteredQueries.reduce((acc, query) => {
    const category = query.category || "General";
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {});

  const priorityBreakdownMap = reportFilteredQueries.reduce((acc, query) => {
    const priority = query.priority || "Medium";
    acc[priority] = (acc[priority] || 0) + 1;
    return acc;
  }, {});

  const toRows = (inputMap) => {
    const rows = Object.entries(inputMap).map(([label, count]) => ({ label, count }));
    rows.sort((a, b) => (reportSort === "Highest First" ? b.count - a.count : a.count - b.count));
    return rows;
  };

  const categoryBreakdownRows = toRows(categoryBreakdownMap);
  const priorityBreakdownRows = toRows(priorityBreakdownMap);
  const displayCategoryRows =
    categoryBreakdownRows.length > 0
      ? categoryBreakdownRows
      : [
          { label: "Crop Disease", count: 7 },
          { label: "Soil Health", count: 5 },
          { label: "Irrigation", count: 4 }
        ];
  const displayPriorityRows =
    priorityBreakdownRows.length > 0
      ? priorityBreakdownRows
      : [
          { label: "High", count: 5 },
          { label: "Medium", count: 8 },
          { label: "Low", count: 5 }
        ];

  const displayReportTotal = reportFilteredQueries.length > 0
    ? reportFilteredQueries.length
    : ROUGH_EXPERT_METRICS.total;
  const displayReportResolved = reportFilteredQueries.length > 0
    ? reportFilteredQueries.filter((query) => query.status === "Replied").length
    : ROUGH_EXPERT_METRICS.replied;
  const displayReportPending = reportFilteredQueries.length > 0
    ? reportFilteredQueries.filter((query) => query.status === "Pending").length
    : ROUGH_EXPERT_METRICS.pending;
  const displayReportHighPriority = reportFilteredQueries.length > 0
    ? reportFilteredQueries.filter(
        (query) => query.priority === "High" || query.priority === "Urgent"
      ).length
    : ROUGH_EXPERT_METRICS.highPriority;

  const downloadCsv = (fileName, rows) => {
    if (!rows || rows.length === 0) {
      return;
    }

    const csvContent = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", fileName);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportCurrentReport = () => {
    if (reportView === "Category Breakdown") {
      const rows = [
        ["Category", "Count"],
        ...categoryBreakdownRows.map((row) => [row.label, row.count])
      ];
      downloadCsv("expert_report_category_breakdown.csv", rows);
      return;
    }

    if (reportView === "Priority Breakdown") {
      const rows = [
        ["Priority", "Count"],
        ...priorityBreakdownRows.map((row) => [row.label, row.count])
      ];
      downloadCsv("expert_report_priority_breakdown.csv", rows);
      return;
    }

    const summaryRows = [
      ["Metric", "Value"],
      ["Report Period", reportPeriod],
      ["Total Consultations", displayReportTotal],
      ["Resolved Issues", displayReportResolved],
      ["Pending Issues", displayReportPending],
      ["High Priority", displayReportHighPriority]
    ];
    downloadCsv("expert_report_summary.csv", summaryRows);
  };

  const exportAllReportViews = () => {
    const allRows = [
      ["Section", "Label", "Count"],
      ["Summary", "Total Consultations", displayReportTotal],
      ["Summary", "Resolved Issues", displayReportResolved],
      ["Summary", "Pending Issues", displayReportPending],
      ["Summary", "High Priority", displayReportHighPriority],
      ...displayCategoryRows.map((row) => ["Category Breakdown", row.label, row.count]),
      ...displayPriorityRows.map((row) => ["Priority Breakdown", row.label, row.count])
    ];
    downloadCsv("expert_report_all_views.csv", allRows);
  };

  const menuItem = (key, label, icon) => (
    <li
      className={activeSection === key ? "active-menu" : ""}
      onClick={() => setActiveSection(key)}
    >
      <span className="menu-icon">{icon}</span> {label}
    </li>
  );

  return (
    <div className="dashboard-layout">

      {/* SIDEBAR */}
      <div className="sidebar">
        <h3>Expert Panel</h3>
        <ul>
          {menuItem("dashboard", "Dashboard", <FaChartLine />)}
          {menuItem("queries", "Farmer Queries", <FaEnvelopeOpenText />)}
          {menuItem("reports", "Reports", <FaFileLines />)}
          {menuItem("suggestions", "Advisory Tips", <FaLightbulb />)}
          {menuItem("profile", "Profile", <FaUser />)}

          <li onClick={() => setShowNotifications(!showNotifications)}>
            <span className="menu-icon"><FaBell /></span> Notifications ({notifications.length})
          </li>

          <li
            onClick={() => {
              localStorage.removeItem("user");
              localStorage.removeItem("token");
              window.location.href = "/";
            }}
          >
            <span className="menu-icon"><FaRightFromBracket /></span> Logout
          </li>
        </ul>

        {showNotifications && (
          <div className="notification-box">
            {notifications.length > 0 ? (
              notifications.map(n => (
                <div key={n.id} className="notification-item">
                  {n.message}
                </div>
              ))
            ) : (
              <div className="notification-item">No new notifications</div>
            )}
          </div>
        )}
      </div>

      {/* CONTENT */}
      <div className="dashboard-content fade-section">

        {/* Dashboard Overview */}
        {activeSection === "dashboard" && (
          <>
            <div className="hero-banner">
              <img
                src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=1200&q=80"
                alt="Agricultural expert support"
              />
              <div className="hero-text">
                <h2>Expert Support Center</h2>
                <p>Review farmer requests and provide practical recommendations quickly.</p>
              </div>
            </div>

            <h2>Dashboard Overview</h2>

            <div className="expert-options-bar">
              <select value={dashboardView} onChange={(e) => setDashboardView(e.target.value)}>
                {DASHBOARD_VIEWS.map((view) => (
                  <option key={view} value={view}>{view}</option>
                ))}
              </select>

              <select
                value={dashboardStatusFilter}
                onChange={(e) => setDashboardStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Replied">Replied</option>
              </select>

              <input
                type="text"
                placeholder="Search issue, category, priority"
                value={dashboardSearch}
                onChange={(e) => setDashboardSearch(e.target.value)}
              />
            </div>

            <div className="report-grid">
              <div className="report-card">
                <h4>Response Rate</h4>
                <h3>{displayResponseRate}%</h3>
              </div>
              <div className="report-card">
                <h4>Avg Response Time</h4>
                <h3>{ROUGH_EXPERT_SERVICE.avgResponseHours} hrs</h3>
              </div>
              <div className="report-card">
                <h4>Active Farmers</h4>
                <h3>{ROUGH_EXPERT_SERVICE.activeFarmers}</h3>
              </div>
              <div className="report-card">
                <h4>Tips Published</h4>
                <h3>{displayTipsPublished}</h3>
              </div>
              <div className="report-card">
                <h4>My Advice History</h4>
                <h3>{ownAdviceHistory.length}</h3>
              </div>
            </div>

            <div className="chart-box">
              <div className="expert-section-header">
                <h3>Live Query Trend</h3>
                <span className="status-indicator">{liveChartEnabled ? "Live" : "Paused"}</span>
              </div>

              <div className="expert-options-bar chart-options">
                <select value={chartMetric} onChange={(e) => setChartMetric(e.target.value)}>
                  {CHART_METRICS.map((metric) => (
                    <option key={metric.value} value={metric.value}>{metric.label}</option>
                  ))}
                </select>

                <select
                  value={chartWindow}
                  onChange={(e) => setChartWindow(Number(e.target.value))}
                >
                  {CHART_WINDOWS.map((windowOption) => (
                    <option key={windowOption.value} value={windowOption.value}>
                      {windowOption.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setLiveChartEnabled((prev) => !prev)}
                >
                  {liveChartEnabled ? "Pause Live" : "Resume Live"}
                </button>
              </div>

              <div className="mini-live-chart">
                {trendData.map((point) => (
                  <div key={point.label} className="mini-chart-col">
                    <div
                      className="mini-chart-bar"
                      style={{ height: `${Math.max((point.value / maxTrendValue) * 100, 6)}%` }}
                      title={`${point.label}: ${point.value}`}
                    ></div>
                    <small>{point.label}</small>
                    <strong>{point.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Farmer Queries */}
        {activeSection === "queries" && (
          <>
            <h2>Farmer Queries</h2>

            <div className="expert-query-toolbar">
              <select value={queryStatusFilter} onChange={(e) => setQueryStatusFilter(e.target.value)}>
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Replied">Replied</option>
              </select>

              <select value={queryCategoryFilter} onChange={(e) => setQueryCategoryFilter(e.target.value)}>
                {queryCategories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>

              <select value={queryPriorityFilter} onChange={(e) => setQueryPriorityFilter(e.target.value)}>
                <option value="All">All Priority</option>
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="report-card">
              <h4>Quick Reply Templates</h4>
              <div className="template-chip-row">
                {EXPERT_REPLY_TEMPLATES.map((template) => (
                  <span key={template.id} className="meta-pill">{template.label}</span>
                ))}
              </div>
            </div>

            {isQueryLoading && (
              <div className="notification-card">
                <p>Loading farmer queries...</p>
              </div>
            )}

            {queryLoadError && !isQueryLoading && (
              <div className="notification-card" style={{borderLeft: "4px solid #ff6b6b"}}>
                <p>{queryLoadError}</p>
                <button onClick={loadQueries} className="btn-secondary">Retry</button>
              </div>
            )}

            {!isQueryLoading && expertFilteredQueries.length === 0 && (
              <div className="query-card">
                <p>No queries match your selected filters.</p>
              </div>
            )}

            {expertFilteredQueries.map(q => (
              <div key={q.id} className="query-card">
                <div className="query-header">
                  <span className={`status ${q.status.toLowerCase()}`}>
                    {q.status}
                  </span>
                  <small>{q.createdAt}</small>
                </div>

                <div className="query-meta-row">
                  <span className="meta-pill">{q.category || "General"}</span>
                  <span className="meta-pill priority-pill">{q.priority || "Medium"}</span>
                </div>

                <p><strong>Problem:</strong> {q.question}</p>

                {q.image && (
                  <img
                    src={q.image}
                    alt="Crop issue"
                    className="query-image"
                  />
                )}

                {q.status === "Pending" && (
                  <form
                    className="query-reply-box"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const reply = (replyDraftById[q.id] || "").trim();
                      if (reply) {
                        replyToQuery(q.id, reply);
                        setReplyDraftById((prev) => ({ ...prev, [q.id]: "" }));
                      }
                    }}
                  >
                    <div className="template-button-row">
                      {EXPERT_REPLY_TEMPLATES.map((template) => (
                        <button
                          key={template.id}
                          type="button"
                          className="template-btn"
                          onClick={() => applyTemplateToQuery(q.id, template.text)}
                          disabled={isReplying && replyingQueryId === q.id}
                        >
                          {template.label}
                        </button>
                      ))}
                    </div>
                    <textarea
                      className="query-reply-input"
                      name="reply"
                      placeholder="Write your expert reply here..."
                      value={replyDraftById[q.id] || ""}
                      onChange={(e) =>
                        setReplyDraftById((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      required
                      disabled={isReplying && replyingQueryId === q.id}
                    />
                    <button type="submit" className="btn-primary" disabled={isReplying && replyingQueryId === q.id}>
                      {isReplying && replyingQueryId === q.id ? "Submitting..." : "Submit Reply"}
                    </button>
                  </form>
                )}

                {q.reply && (
                  <div className="reply-box">
                    <p><strong>Your Reply:</strong> {q.reply}</p>
                  </div>
                )}

                <button
                  type="button"
                  className="btn-secondary"
                  disabled={isDeletingQueryId === q.id}
                  onClick={() => removeQuery(q.id)}
                >
                  {isDeletingQueryId === q.id ? "Deleting..." : "Delete Request"}
                </button>
              </div>
            ))}
          </>
        )}

        {/* Reports */}
        {activeSection === "reports" && (
          <>
            <h2>Expert Performance Report</h2>

            <div className="expert-options-bar report-options">
              <select value={reportPeriod} onChange={(e) => setReportPeriod(e.target.value)}>
                {REPORT_PERIODS.map((period) => (
                  <option key={period} value={period}>{period}</option>
                ))}
              </select>

              <select value={reportView} onChange={(e) => setReportView(e.target.value)}>
                {REPORT_VIEWS.map((view) => (
                  <option key={view} value={view}>{view}</option>
                ))}
              </select>

              <select value={reportSort} onChange={(e) => setReportSort(e.target.value)}>
                <option value="Highest First">Highest First</option>
                <option value="Lowest First">Lowest First</option>
              </select>

              <button type="button" className="btn-secondary" onClick={exportCurrentReport}>
                Export Current CSV
              </button>

              <button type="button" className="btn-secondary" onClick={exportAllReportViews}>
                Export Full CSV
              </button>
            </div>

            <div className="report-grid">
              <div className="report-card">
                <h4>Total Consultations</h4>
                <h3>{displayReportTotal}</h3>
              </div>
              <div className="report-card">
                <h4>Resolved Issues</h4>
                <h3>{displayReportResolved}</h3>
              </div>
              <div className="report-card">
                <h4>Pending Issues</h4>
                <h3>{displayReportPending}</h3>
              </div>
              <div className="report-card">
                <h4>High Priority</h4>
                <h3>{displayReportHighPriority}</h3>
              </div>
            </div>

            <div className="profile-card">
              {reportView === "Summary" && (
                <>
                  <p><strong>Response Rate:</strong> {
                    reportFilteredQueries.length === 0
                      ? `${ROUGH_EXPERT_METRICS.responseRate}%`
                      : `${Math.round((reportFilteredQueries.filter((query) => query.status === "Replied").length / reportFilteredQueries.length) * 100)}%`
                  }</p>
                  <p><strong>Open Follow-ups:</strong> {displayReportPending}</p>
                  <p><strong>Performance Rating:</strong> ⭐⭐⭐⭐☆</p>
                </>
              )}

              {reportView === "Category Breakdown" && (
                <div className="report-detail-list">
                  {displayCategoryRows.map((row) => (
                    <div key={row.label} className="report-detail-row">
                      <span>{row.label}</span>
                      <strong>{row.count}</strong>
                    </div>
                  ))}
                </div>
              )}

              {reportView === "Priority Breakdown" && (
                <div className="report-detail-list">
                  {displayPriorityRows.map((row) => (
                    <div key={row.label} className="report-detail-row">
                      <span>{row.label}</span>
                      <strong>{row.count}</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* Suggestions / Advisory Tips */}
        {activeSection === "suggestions" && (
          <>
            <h2>💡 Expert Advisory Tips for Farmers</h2>
            <p className="section-description">
              Share valuable farming insights, best practices, and actionable tips that can help farmers improve their crop yield and farm management.
            </p>

            {/* Add New Suggestion Form */}
            <div className="suggestion-add-card">
              <h3>✍️ Post New Advisory Tip</h3>
              <form onSubmit={addSuggestion} className="suggestion-form">
                <div className="form-row">
                  <label>
                    Title
                    <input
                      type="text"
                      placeholder="E.g., Best Time for Pesticide Application"
                      value={newSuggestionTitle}
                      onChange={(e) => setNewSuggestionTitle(e.target.value)}
                      required
                      disabled={isPostingSuggestion}
                    />
                  </label>
                  
                  <label>
                    Category
                    <select
                      value={newSuggestionCategory}
                      onChange={(e) => setNewSuggestionCategory(e.target.value)}
                      disabled={isPostingSuggestion}
                    >
                      <option>Pest Control</option>
                      <option>Soil Health</option>
                      <option>Irrigation</option>
                      <option>Crop Disease</option>
                      <option>Fertilizer Guidance</option>
                      <option>Market Advisory</option>
                    </select>
                  </label>
                </div>

                <label>
                  Suggestion Details
                  <textarea
                    placeholder="Provide detailed, actionable advice that farmers can immediately apply..."
                    value={newSuggestionText}
                    onChange={(e) => setNewSuggestionText(e.target.value)}
                    rows="4"
                    required
                    disabled={isPostingSuggestion}
                  />
                </label>

                <button type="submit" className="btn-primary" disabled={isPostingSuggestion}>
                  {isPostingSuggestion ? "📤 Posting..." : "📤 Post Suggestion"}
                </button>
              </form>
            </div>

            {isSuggestionsLoading && (
              <div className="notification-card">
                <p>Loading suggestions...</p>
              </div>
            )}

            {suggestionsLoadError && !isSuggestionsLoading && (
              <div className="notification-card" style={{borderLeft: "4px solid #ff6b6b"}}>
                <p>{suggestionsLoadError}</p>
                <button onClick={loadSuggestions} className="btn-secondary">Retry</button>
              </div>
            )}

            {/* Suggestions List */}
            {!isSuggestionsLoading && (
            <div className="suggestions-grid">
              {suggestions.map((suggestion) => (
                <div key={suggestion.id} className="suggestion-card">
                  <div className="suggestion-header">
                    <span className="suggestion-category-badge">{suggestion.category}</span>
                    <span className="suggestion-date">{new Date(suggestion.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                  
                  <h3>{suggestion.title}</h3>
                  <p className="suggestion-text">{suggestion.suggestion}</p>
                  
                  <div className="suggestion-footer">
                    <div className="suggestion-expert">
                      <span className="expert-icon">👨‍🌾</span>
                      <span>{suggestion.expert}</span>
                    </div>
                    <button 
                      className="like-btn"
                      onClick={() => likeSuggestion(suggestion.id)}
                    >
                      👍 {suggestion.likes}
                    </button>
                  </div>
                </div>
              ))}
            </div>
            )}
          </>
        )}

        {/* Profile */}
        {activeSection === "profile" && (
          <>
            <div className="profile-hero" aria-hidden="true">
              <img
                src="https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1200&q=80"
                alt=""
              />
            </div>

            <div className="profile-container">
              
              {/* Personal Information Card */}
              <div className="profile-card">
                <div className="profile-header">
                  <img
                    src={expertProfile.avatar}
                    alt="Profile"
                    className="profile-avatar-large"
                  />
                  <div>
                    <h3>{expertProfile.name}</h3>
                    <p className="profile-subtitle">{expertProfile.specialization}</p>
                    <div className="rating-display">
                      ⭐ {expertProfile.rating || "N/A"} / 5.0
                    </div>
                  </div>
                </div>

                <div className="profile-info-grid">
                  <div className="info-item">
                    <strong>📧 Email</strong>
                    <span>{expertProfile.email}</span>
                  </div>
                  <div className="info-item">
                    <strong>📱 Phone</strong>
                    <span>{expertProfile.phone}</span>
                  </div>
                  <div className="info-item">
                    <strong>📍 Location</strong>
                    <span>{expertProfile.location}</span>
                  </div>
                  <div className="info-item">
                    <strong>🎓 Education</strong>
                    <span>{expertProfile.education}</span>
                  </div>
                  <div className="info-item">
                    <strong>💼 Experience</strong>
                    <span>{expertProfile.experience}</span>
                  </div>
                  <div className="info-item">
                    <strong>📅 Member Since</strong>
                    <span>{expertProfile.joinedDate}</span>
                  </div>
                </div>

                <button className="edit-btn" onClick={openEditProfile}>✏️ Edit Profile</button>
              </div>

              {/* Professional Details Card */}
              <div className="profile-card">
                <h3>🎯 Professional Details</h3>
                
                <div className="info-item">
                  <strong>Specialization</strong>
                  <span>{expertProfile.specialization}</span>
                </div>

                <div className="info-item">
                  <strong>Certifications</strong>
                  <div className="badge-container">
                    {expertProfile.certifications.map((cert, idx) => (
                      <span key={idx} className="badge badge-success">{cert}</span>
                    ))}
                  </div>
                </div>

                <div className="info-item">
                  <strong>Crop Expertise</strong>
                  <div className="badge-container">
                    {expertProfile.expertise.map((crop, idx) => (
                      <span key={idx} className="badge">{crop}</span>
                    ))}
                  </div>
                </div>

                <div className="info-item">
                  <strong>Languages</strong>
                  <span>{expertProfile.languages}</span>
                </div>
              </div>

              {/* Performance Stats Card */}
              <div className="profile-card">
                <h3>📊 Performance Statistics</h3>
                
                <div className="stat-grid">
                  <div className="mini-stat">
                    <div className="mini-stat-value">{totalQueries}</div>
                    <div className="mini-stat-label">Total Consultations</div>
                  </div>
                  <div className="mini-stat">
                    <div className="mini-stat-value">{repliedQueries}</div>
                    <div className="mini-stat-label">Resolved</div>
                  </div>
                  <div className="mini-stat">
                    <div className="mini-stat-value">{pendingQueries}</div>
                    <div className="mini-stat-label">Pending</div>
                  </div>
                  <div className="mini-stat">
                    <div className="mini-stat-value">{expertProfile.rating}</div>
                    <div className="mini-stat-label">Rating</div>
                  </div>
                </div>
              </div>

              {/* Achievements Card */}
              <div className="profile-card">
                <h3>🏆 Achievements & Recognition</h3>
                
                <div className="achievement-list">
                  <div className="achievement-item">
                    <span className="achievement-icon">🌟</span>
                    <div>
                      <strong>Top Expert</strong>
                      <p>Rated 4.8+ stars by farmers</p>
                    </div>
                  </div>
                  <div className="achievement-item">
                    <span className="achievement-icon">💬</span>
                    <div>
                      <strong>Active Consultant</strong>
                      <p>Helped {repliedQueries} farmers</p>
                    </div>
                  </div>
                  <div className="achievement-item">
                    <span className="achievement-icon">⚡</span>
                    <div>
                      <strong>Quick Responder</strong>
                      <p>Average response time: 2 hours</p>
                    </div>
                  </div>
                  <div className="achievement-item">
                    <span className="achievement-icon">🎓</span>
                    <div>
                      <strong>Certified Professional</strong>
                      <p>{expertProfile.certifications.length} certifications</p>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Edit Profile Modal */}
            {isEditingProfile && (
              <div className="modal-overlay" onClick={cancelEditProfile}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                  <h3>✏️ Edit Profile</h3>
                  
                  <div className="edit-form">
                    <label>
                      <strong>Name</strong>
                      <input
                        type="text"
                        value={editedProfile.name || ""}
                        onChange={(e) => setEditedProfile({...editedProfile, name: e.target.value})}
                      />
                    </label>

                    <label>
                      <strong>Email</strong>
                      <input
                        type="email"
                        value={editedProfile.email || ""}
                        onChange={(e) => setEditedProfile({...editedProfile, email: e.target.value})}
                      />
                    </label>

                    <label>
                      <strong>Phone</strong>
                      <input
                        type="tel"
                        value={editedProfile.phone || ""}
                        onChange={(e) => setEditedProfile({...editedProfile, phone: e.target.value})}
                      />
                    </label>

                    <label>
                      <strong>Specialization</strong>
                      <input
                        type="text"
                        value={editedProfile.specialization || ""}
                        onChange={(e) => setEditedProfile({...editedProfile, specialization: e.target.value})}
                      />
                    </label>

                    <label>
                      <strong>Location</strong>
                      <input
                        type="text"
                        value={editedProfile.location || ""}
                        onChange={(e) => setEditedProfile({...editedProfile, location: e.target.value})}
                      />
                    </label>

                    <div className="modal-actions">
                      <button className="btn-save" onClick={saveEditedProfile}>💾 Save Changes</button>
                      <button className="btn-cancel" onClick={cancelEditProfile}>❌ Cancel</button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}

export default ExpertDashboard;