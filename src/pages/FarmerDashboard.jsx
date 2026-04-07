import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import { fetchFarmerQueries, submitFarmerQuery } from "../services/farmerQueryService";
import { createProduct, deleteProduct, fetchFarmerProducts, updateProduct } from "../services/productService";
import { apiClient, persistAuthSession, getStoredToken } from "../services/apiClient";

const QUERY_CATEGORIES = [
  "Pest Control",
  "Soil Health",
  "Irrigation",
  "Crop Disease",
  "Fertilizer Guidance",
  "Market Advisory"
];

const QUERY_PRIORITIES = ["Low", "Medium", "High", "Urgent"];

const REPORT_PERIODS = ["Last 7 Days", "Last 30 Days", "This Season", "All Time"];
const ROUGH_FARMER_METRICS = {
  total: 12,
  resolved: 8,
  pending: 4,
  highPriority: 3,
  withPhoto: 6,
  responseRate: 67
};

const QUERY_EXAMPLES = [
  {
    question: "Rice leaves have brown spots after recent rain. What treatment should I use?",
    category: "Crop Disease",
    priority: "High",
    fieldLocation: "North Field"
  },
  {
    question: "My drip irrigation is uneven in chili crop. How to fix water flow?",
    category: "Irrigation",
    priority: "Medium",
    fieldLocation: "Plot B"
  },
  {
    question: "Which fertilizer mix is best for maize at flowering stage?",
    category: "Fertilizer Guidance",
    priority: "Low",
    fieldLocation: "South Patch"
  }
];

const FARMER_QUICK_OPTIONS = [
  {
    id: "disease-check",
    title: "Disease Check",
    category: "Crop Disease",
    priority: "High",
    question: "Leaves are showing sudden discoloration. Need immediate diagnosis steps."
  },
  {
    id: "irrigation-plan",
    title: "Irrigation Help",
    category: "Irrigation",
    priority: "Medium",
    question: "Please suggest watering schedule for current crop stage."
  },
  {
    id: "market-advice",
    title: "Market Advice",
    category: "Market Advisory",
    priority: "Low",
    question: "What is the right time to sell this week for better market price?"
  }
];

const DEFAULT_DIRECT_SALES_LISTINGS = [
  {
    id: 1,
    cropName: "Tomato",
    quantity: "850 kg",
    pricePerUnit: "₹26 / kg",
    location: "Coimbatore",
    harvestDate: "2026-02-20",
    notes: "Fresh harvest, same-day pickup preferred.",
    seller: "Ravi Kumar",
    createdAt: "2/20/2026, 09:30:00 AM"
  },
  {
    id: 2,
    cropName: "Groundnut",
    quantity: "1.2 ton",
    pricePerUnit: "₹74 / kg",
    location: "Guntur",
    harvestDate: "2026-02-18",
    notes: "Dry and cleaned stock available.",
    seller: "Lakshmi Devi",
    createdAt: "2/18/2026, 11:15:00 AM"
  }
];

const FARMER_PROFILES = [
  {
    id: "ravi",
    name: "Ravi Kumar",
    email: "ravi.farmer@example.com",
    phone: "9876543210",
    location: "Tamil Nadu",
    farmSize: "5 Acres",
    avatar: "https://i.pravatar.cc/150?img=12",
    joinedDate: "January 2024",
    cropTypes: ["Rice", "Wheat", "Vegetables"],
    farmingExperience: "12 Years",
    language: "Tamil, English",
    address: "Coimbatore District, Tamil Nadu",
    completion: 85
  },
  {
    id: "lakshmi",
    name: "Lakshmi Devi",
    email: "lakshmi.farmer@example.com",
    phone: "9123456780",
    location: "Andhra Pradesh",
    farmSize: "3.5 Acres",
    avatar: "https://i.pravatar.cc/150?img=5",
    joinedDate: "August 2024",
    cropTypes: ["Groundnut", "Maize", "Chili"],
    farmingExperience: "9 Years",
    language: "Telugu, English",
    address: "Guntur District, Andhra Pradesh",
    completion: 92
  },
  {
    id: "muthu",
    name: "Muthu Vel",
    email: "muthu.farmer@example.com",
    phone: "9001122334",
    location: "Karnataka",
    farmSize: "4 Acres",
    avatar: "https://i.pravatar.cc/150?img=21",
    joinedDate: "May 2024",
    cropTypes: ["Sugarcane", "Paddy"],
    farmingExperience: "11 Years",
    language: "Kannada, Tamil",
    address: "Mandya District, Karnataka",
    completion: 88
  },
  {
    id: "anitha",
    name: "Anitha Rani",
    email: "anitha.farmer@example.com",
    phone: "9887766554",
    location: "Telangana",
    farmSize: "2.8 Acres",
    avatar: "https://i.pravatar.cc/150?img=32",
    joinedDate: "September 2024",
    cropTypes: ["Cotton", "Red Gram"],
    farmingExperience: "7 Years",
    language: "Telugu, Hindi",
    address: "Warangal Rural, Telangana",
    completion: 84
  },
  {
    id: "devraj",
    name: "Devraj Singh",
    email: "devraj.farmer@example.com",
    phone: "9712345601",
    location: "Punjab",
    farmSize: "6 Acres",
    avatar: "https://i.pravatar.cc/150?img=65",
    joinedDate: "February 2024",
    cropTypes: ["Wheat", "Mustard"],
    farmingExperience: "14 Years",
    language: "Punjabi, Hindi",
    address: "Ludhiana, Punjab",
    completion: 90
  }
];

const normalizeEmail = (value) => String(value || "").trim().toLowerCase();

const parseCropTypes = (cropTypes) => {
  if (Array.isArray(cropTypes)) {
    return cropTypes.filter(Boolean);
  }
  if (typeof cropTypes === "string") {
    return cropTypes.split(",").map((crop) => crop.trim()).filter(Boolean);
  }
  return [];
};

const buildFallbackFarmerProfile = (loggedInUser) => {
  const profileStore = JSON.parse(localStorage.getItem("farmconnect_profiles") || "{}");
  const emailKey = normalizeEmail(loggedInUser?.email);
  const registeredProfile = emailKey ? (profileStore[emailKey] || {}) : {};
  const matchedProfile = FARMER_PROFILES.find(
    (farmer) => normalizeEmail(farmer.email) === emailKey
  );

  const parsedCropTypes = parseCropTypes(registeredProfile.cropTypes);

  if (matchedProfile) {
    return {
      ...matchedProfile,
      name: loggedInUser?.name || matchedProfile.name,
      email: loggedInUser?.email || matchedProfile.email,
      phone: loggedInUser?.phone || registeredProfile.phone || matchedProfile.phone,
      location: loggedInUser?.location || registeredProfile.location || matchedProfile.location,
      farmSize: registeredProfile.farmSize || matchedProfile.farmSize,
      address: registeredProfile.address || matchedProfile.address,
      cropTypes: parsedCropTypes.length > 0 ? parsedCropTypes : matchedProfile.cropTypes,
    };
  }

  return {
    ...FARMER_PROFILES[0],
    id: loggedInUser?.id || "current-user",
    name: loggedInUser?.name || "Farmer User",
    email: loggedInUser?.email || "farmer@example.com",
    phone: loggedInUser?.phone || registeredProfile.phone || "Not provided",
    location: loggedInUser?.location || registeredProfile.location || "Not provided",
    farmSize: registeredProfile.farmSize || "Not provided",
    address: registeredProfile.address || "Not provided",
    joinedDate: "Recently",
    cropTypes: parsedCropTypes.length > 0 ? parsedCropTypes : ["Not set"],
    farmingExperience: "Not set",
    language: "Not set",
    completion: 65,
  };
};

const mapBackendFarmerToProfile = (backendFarmer, baseProfile) => {
  const parsedCropTypes = parseCropTypes(backendFarmer?.cropTypes);
  return {
    ...baseProfile,
    id: backendFarmer?.id || backendFarmer?.userId || baseProfile.id,
    name: backendFarmer?.fullName || backendFarmer?.name || baseProfile.name,
    email: backendFarmer?.email || baseProfile.email,
    phone: backendFarmer?.phone || baseProfile.phone,
    location: backendFarmer?.location || backendFarmer?.district || baseProfile.location,
    farmSize: backendFarmer?.farmSize || baseProfile.farmSize,
    address: backendFarmer?.address || baseProfile.address,
    cropTypes: parsedCropTypes.length > 0 ? parsedCropTypes : baseProfile.cropTypes,
  };
};

function FarmerDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [queries, setQueries] = useState([]);
  const [queryText, setQueryText] = useState("");
  const [queryImage, setQueryImage] = useState(null);
  const [queryCategory, setQueryCategory] = useState(QUERY_CATEGORIES[0]);
  const [queryPriority, setQueryPriority] = useState(QUERY_PRIORITIES[1]);
  const [queryLocation, setQueryLocation] = useState("");
  const [queryFilterStatus, setQueryFilterStatus] = useState("All");
  const [querySearchText, setQuerySearchText] = useState("");
  const [querySortBy, setQuerySortBy] = useState("newest");
  const [reportPeriod, setReportPeriod] = useState(REPORT_PERIODS[1]);
  const [queryFeedback, setQueryFeedback] = useState("");
  const [isQueryLoading, setIsQueryLoading] = useState(true);
  const [queryLoadError, setQueryLoadError] = useState("");
  const [isPostingQuery, setIsPostingQuery] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editedProfile, setEditedProfile] = useState({});
  const [directSalesListings, setDirectSalesListings] = useState([]);
  const [saleCropName, setSaleCropName] = useState("");
  const [saleQuantity, setSaleQuantity] = useState("");
  const [salePricePerUnit, setSalePricePerUnit] = useState("");
  const [saleLocation, setSaleLocation] = useState("");
  const [saleHarvestDate, setSaleHarvestDate] = useState("");
  const [saleNotes, setSaleNotes] = useState("");
  const [salesFeedback, setSalesFeedback] = useState("");
  const [isPublishingSale, setIsPublishingSale] = useState(false);
  const [isUpdatingSaleId, setIsUpdatingSaleId] = useState(null);
  const [isDeletingSaleId, setIsDeletingSaleId] = useState(null);

  const [loggedInUser, setLoggedInUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null") || {});
  const [profile, setProfile] = useState(() => buildFallbackFarmerProfile(loggedInUser));

  const syncLocalProfileStore = (nextProfile) => {
    const nextUser = {
      ...loggedInUser,
      id: loggedInUser?.id || nextProfile.id,
      name: nextProfile.name,
      email: nextProfile.email,
      role: loggedInUser?.role || "FARMER",
      phone: nextProfile.phone,
      location: nextProfile.location,
    };

    persistAuthSession({ user: nextUser, token: getStoredToken() });
    setLoggedInUser(nextUser);

    const emailKey = normalizeEmail(nextProfile.email);
    if (!emailKey) {
      return;
    }

    try {
      const profileStore = JSON.parse(localStorage.getItem("farmconnect_profiles") || "{}");
      profileStore[emailKey] = {
        ...(profileStore[emailKey] || {}),
        name: nextProfile.name,
        role: "FARMER",
        phone: nextProfile.phone,
        location: nextProfile.location,
        farmSize: nextProfile.farmSize,
        address: nextProfile.address,
        cropTypes: Array.isArray(nextProfile.cropTypes)
          ? nextProfile.cropTypes.join(", ")
          : nextProfile.cropTypes,
      };
      localStorage.setItem("farmconnect_profiles", JSON.stringify(profileStore));
    } catch {
      // Ignore local cache failures.
    }
  };

  const loadFarmerProfile = async () => {
    const fallbackProfile = buildFallbackFarmerProfile(loggedInUser);
    setProfile(fallbackProfile);

    try {
      const response = await apiClient.get("/api/public/farmers", { skipAuth: true });
      const responseData = response?.data;
      const farmers = Array.isArray(responseData)
        ? responseData
        : Array.isArray(responseData?.items)
          ? responseData.items
          : Array.isArray(responseData?.users)
            ? responseData.users
            : [];

      const matchedFarmer = farmers.find((farmer) => {
        const sameId = loggedInUser?.id && (farmer?.id === loggedInUser.id || farmer?.userId === loggedInUser.id);
        const sameEmail = normalizeEmail(farmer?.email) && normalizeEmail(farmer?.email) === normalizeEmail(loggedInUser?.email);
        return sameId || sameEmail;
      });

      if (matchedFarmer) {
        const nextProfile = mapBackendFarmerToProfile(matchedFarmer, fallbackProfile);
        setProfile(nextProfile);
        syncLocalProfileStore(nextProfile);
      }
    } catch {
      // Keep fallback/local profile if backend profile is unavailable.
    }
  };

  const loadQueries = async () => {
    setIsQueryLoading(true);
    setQueryLoadError("");

    if (!loggedInUser.id) {
      setQueries([]);
      setQueryLoadError("Farmer account id is missing. Please login again.");
      setIsQueryLoading(false);
      return;
    }

    try {
      const loadedQueries = await fetchFarmerQueries(loggedInUser.id, QUERY_EXAMPLES);
      setQueries(Array.isArray(loadedQueries) ? loadedQueries : []);
    } catch (error) {
      setQueryLoadError(
        error?.response?.data?.message ||
        error?.message ||
        "Could not load your queries right now. Please retry."
      );
    } finally {
      setIsQueryLoading(false);
    }
  };

  useEffect(() => {
    loadQueries();
  }, []);

  useEffect(() => {
    loadFarmerProfile();
  }, []);

  useEffect(() => {
    if (activeSection === "profile") {
      loadFarmerProfile();
    }
  }, [activeSection]);

  useEffect(() => {
    const onFocus = () => {
      loadFarmerProfile();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loggedInUser]);

  const loadDirectSalesListings = async () => {
    if (!loggedInUser.id) {
      setDirectSalesListings([]);
      setSalesFeedback("Farmer account id is missing. Please login again.");
      return;
    }

    try {
      const loadedListings = await fetchFarmerProducts(
        loggedInUser.id,
        DEFAULT_DIRECT_SALES_LISTINGS
      );

      setDirectSalesListings(Array.isArray(loadedListings) ? loadedListings : DEFAULT_DIRECT_SALES_LISTINGS);
    } catch (error) {
      setDirectSalesListings(DEFAULT_DIRECT_SALES_LISTINGS);
      setSalesFeedback(
        error?.response?.data?.message ||
        error?.message ||
        "Could not load your direct sales listings right now."
      );
    }
  };

  useEffect(() => {
    loadDirectSalesListings();
  }, []);

  const getExpertSuggestion = (category) => {
    if (category === "Crop Disease") {
      return "Inspect lower leaves daily and spray only in early morning or evening to reduce stress.";
    }
    if (category === "Irrigation") {
      return "Check emitter clogging every 3-4 days and maintain uniform pressure across lines.";
    }
    if (category === "Soil Health") {
      return "Do a quick pH and moisture check before the next fertilizer application.";
    }
    if (category === "Fertilizer Guidance") {
      return "Split fertilizer dose into smaller intervals for better nutrient uptake.";
    }
    return "Capture clear leaf and stem images and track changes over 2-3 days for better diagnosis.";
  };

  const applyExampleQuery = (example) => {
    setQueryText(example.question);
    setQueryCategory(example.category);
    setQueryPriority(example.priority);
    setQueryLocation(example.fieldLocation);
    setQueryFeedback("Example loaded. You can edit and send now.");
  };

  const useQuickOption = (option) => {
    setQueryCategory(option.category);
    setQueryPriority(option.priority);
    setQueryText(option.question);
    setQueryLocation(profile.location);
    setQueryFeedback(`Option \"${option.title}\" loaded. Review and send your query.`);
    setActiveSection("queries");
  };

  const openEditProfile = () => {
    setEditedProfile({
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      location: profile.location,
      address: profile.address,
      farmSize: profile.farmSize
    });
    setIsEditingProfile(true);
  };

  const saveEditedProfile = async () => {
    const nextProfile = {
      ...profile,
      ...editedProfile,
      cropTypes: Array.isArray(profile.cropTypes) ? profile.cropTypes : ["Not set"],
    };

    setProfile(nextProfile);
    syncLocalProfileStore(nextProfile);

    setQueryFeedback("Profile updated successfully!");
    setIsEditingProfile(false);
    setTimeout(() => setQueryFeedback(""), 3000);
  };

  const cancelEditProfile = () => {
    setIsEditingProfile(false);
    setEditedProfile({});
  };

  const postQuery = async (e) => {
    e.preventDefault();

    const cleanedQuestion = queryText.trim();

    if (!cleanedQuestion) {
      setQueryFeedback("Please enter your crop issue before sending.");
      return;
    }

    if (!loggedInUser.id) {
      setQueryFeedback("Farmer account id is missing. Please login again.");
      return;
    }

    setIsPostingQuery(true);
    try {
      const result = await submitFarmerQuery({
        farmerId: loggedInUser.id,
        queryText: cleanedQuestion,
        queryImage,
        queryCategory,
        queryPriority,
        queryLocation,
        defaultLocation: profile.location,
      });

      setQueries((prevQueries) => [result.createdQuery, ...prevQueries]);
      setQueryFeedback("Query sent successfully. Experts will respond soon.");

      setQueryText("");
      setQueryImage(null);
      setQueryCategory(QUERY_CATEGORIES[0]);
      setQueryPriority(QUERY_PRIORITIES[1]);
      setQueryLocation("");
    } catch (error) {
      setQueryFeedback(
        error?.response?.data?.message ||
        error?.message ||
        "Could not send your query right now. Please try again."
      );
    } finally {
      setIsPostingQuery(false);
    }
  };

  const postDirectSaleListing = async (e) => {
    e.preventDefault();

    if (!saleCropName.trim() || !saleQuantity.trim() || !salePricePerUnit.trim()) {
      setSalesFeedback("Please add crop name, quantity, and price before publishing.");
      return;
    }

    if (!loggedInUser.id) {
      setSalesFeedback("Farmer account id is missing. Please login again.");
      return;
    }

    setIsPublishingSale(true);
    try {
      const result = await createProduct(
        loggedInUser.id,
        {
          cropName: saleCropName.trim(),
          quantity: saleQuantity.trim(),
          pricePerUnit: salePricePerUnit.trim(),
          location: saleLocation.trim() || profile.location,
          harvestDate: saleHarvestDate || "Not specified",
          notes: saleNotes.trim() || "No extra details provided.",
          seller: profile.name,
        }
      );

      const updatedListings = [result.product, ...directSalesListings];

      setDirectSalesListings(updatedListings);
      setSalesFeedback("Your direct crop listing is live now. Buyers can contact you directly.");

      setSaleCropName("");
      setSaleQuantity("");
      setSalePricePerUnit("");
      setSaleLocation("");
      setSaleHarvestDate("");
      setSaleNotes("");
    } catch (error) {
      setSalesFeedback(
        error?.response?.data?.message ||
        error?.message ||
        "Could not publish your crop listing right now."
      );
    } finally {
      setIsPublishingSale(false);
    }
  };

  const removeDirectSaleListing = async (id) => {
    setIsDeletingSaleId(id);
    try {
      await deleteProduct(id);
      const updated = directSalesListings.filter((item) => item.id !== id);
      setDirectSalesListings(updated);
      setSalesFeedback("Listing removed from direct sales.");
    } catch (error) {
      setSalesFeedback(
        error?.response?.data?.message ||
        error?.message ||
        "Could not remove listing right now."
      );
    } finally {
      setIsDeletingSaleId(null);
    }
  };

  const editDirectSaleListing = async (listing) => {
    const nextPrice = window.prompt("Update price per unit", listing.pricePerUnit || "");
    if (nextPrice === null || !String(nextPrice).trim()) {
      return;
    }

    const nextQuantity = window.prompt("Update quantity", listing.quantity || "");
    if (nextQuantity === null || !String(nextQuantity).trim()) {
      return;
    }

    setIsUpdatingSaleId(listing.id);
    try {
      const updatedListing = await updateProduct(listing.id, {
        ...listing,
        pricePerUnit: String(nextPrice).trim(),
        quantity: String(nextQuantity).trim(),
      });

      setDirectSalesListings((prev) => prev.map((item) => (item.id === listing.id ? updatedListing : item)));
      setSalesFeedback("Listing updated successfully.");
    } catch (error) {
      setSalesFeedback(
        error?.response?.data?.message ||
        error?.message ||
        "Could not update listing right now."
      );
    } finally {
      setIsUpdatingSaleId(null);
    }
  };

  const totalQueries = queries.length;
  const repliedQueries = queries.filter(q => q.status === "Replied").length;
  const pendingQueries = totalQueries - repliedQueries;
  const highPriorityQueries = queries.filter(
    (q) => q.priority === "High" || q.priority === "Urgent"
  ).length;
  const queriesWithImage = queries.filter((q) => Boolean(q.image)).length;
  const hasQueryData = totalQueries > 0;

  const displayTotalQueries = hasQueryData ? totalQueries : ROUGH_FARMER_METRICS.total;
  const displayRepliedQueries = hasQueryData ? repliedQueries : ROUGH_FARMER_METRICS.resolved;
  const displayPendingQueries = hasQueryData ? pendingQueries : ROUGH_FARMER_METRICS.pending;
  const displayHighPriorityQueries = hasQueryData
    ? highPriorityQueries
    : ROUGH_FARMER_METRICS.highPriority;
  const displayQueriesWithImage = hasQueryData
    ? queriesWithImage
    : ROUGH_FARMER_METRICS.withPhoto;

  const filteredQueries = queries
    .filter((q) => {
      if (queryFilterStatus === "All") {
        return true;
      }
      return q.status === queryFilterStatus;
    })
    .filter((q) => {
      if (!querySearchText.trim()) {
        return true;
      }

      const search = querySearchText.toLowerCase();
      return (
        q.question.toLowerCase().includes(search) ||
        (q.category || "").toLowerCase().includes(search) ||
        (q.priority || "").toLowerCase().includes(search)
      );
    })
    .sort((a, b) => {
      if (querySortBy === "oldest") {
        return a.id - b.id;
      }
      if (querySortBy === "priority") {
        const rank = { Urgent: 4, High: 3, Medium: 2, Low: 1 };
        return (rank[b.priority] || 0) - (rank[a.priority] || 0);
      }
      return b.id - a.id;
    });

  const categorySummary = QUERY_CATEGORIES.map((category) => ({
    category,
    count: queries.filter((q) => (q.category || QUERY_CATEGORIES[0]) === category)
      .length
  }));
  const displayCategorySummary = hasQueryData
    ? categorySummary
    : [
        { category: "Crop Disease", count: 4 },
        { category: "Soil Health", count: 3 },
        { category: "Irrigation", count: 2 },
        { category: "Pest Control", count: 3 }
      ];

  return (
    <div className="dashboard-layout">

      <Sidebar
        role="Farmer"
        activeSection={activeSection}
        setActiveSection={setActiveSection}
      />

      <div className="dashboard-content fade-section">

        {/* DASHBOARD */}
        {activeSection === "dashboard" && (
          <>
            <div className="hero-banner">
              <img
                src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1200&q=80"
                alt="Farm"
              />
              <div className="hero-text">
                <h2>Welcome back, {profile.name}</h2>
                <p>Manage your crop health & expert consultations</p>
              </div>
            </div>

            <div className="stats-row advanced">
              <StatCard title="Total Queries" value={displayTotalQueries} icon="📄" />
              <StatCard title="Replied" value={displayRepliedQueries} icon="✅" />
              <StatCard title="Pending" value={displayPendingQueries} icon="⏳" />
            </div>

            <div className="farmer-options-grid">
              {FARMER_QUICK_OPTIONS.map((option) => (
                <div key={option.id} className="farmer-option-card">
                  <h4>{option.title}</h4>
                  <p>{option.question}</p>
                  <div className="query-meta-row">
                    <span className="meta-pill">{option.category}</span>
                    <span className="meta-pill priority-pill">{option.priority}</span>
                  </div>
                  <button type="button" className="btn-secondary" onClick={() => useQuickOption(option)}>
                    Use This Option
                  </button>
                </div>
              ))}
            </div>

            <div className="report-card">
              <h4>Today’s Advisory</h4>
              <div className="advisory-list">
                <div className="advisory-item">🌤️ Prefer early-morning irrigation to reduce evaporation.</div>
                <div className="advisory-item">🧪 Check soil moisture before adding top-dressing fertilizer.</div>
                <div className="advisory-item">📷 Upload close crop photos for faster expert diagnosis.</div>
              </div>
            </div>
          </>
        )}

        {/* MY QUERIES */}
        {activeSection === "queries" && (
          <>
            <h2>Submit Crop Issue</h2>
            {isQueryLoading && <div className="notification-card">Loading your query history...</div>}
            {queryLoadError && !isQueryLoading && (
              <div className="notification-card">
                <p>{queryLoadError}</p>
                <button type="button" className="btn-secondary" onClick={loadQueries}>
                  Retry
                </button>
              </div>
            )}

            <div className="query-example-box">
              <h4>Example Queries</h4>
              <div className="query-example-list">
                {QUERY_EXAMPLES.map((example) => (
                  <button
                    key={example.question}
                    type="button"
                    className="query-example-btn"
                    onClick={() => applyExampleQuery(example)}
                  >
                    {example.question}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={postQuery} className="query-form advanced-form">
              <div className="query-option-grid">
                <label>
                  Category
                  <select
                    value={queryCategory}
                    onChange={(e) => setQueryCategory(e.target.value)}
                  >
                    {QUERY_CATEGORIES.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Priority
                  <select
                    value={queryPriority}
                    onChange={(e) => setQueryPriority(e.target.value)}
                  >
                    {QUERY_PRIORITIES.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <input
                type="text"
                placeholder="Field or village location (optional)"
                value={queryLocation}
                onChange={(e) => setQueryLocation(e.target.value)}
              />

              <textarea
                className="query-description-input"
                placeholder="Describe your crop issue in detail..."
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                required
              />

              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const selectedFile = e.target.files?.[0];
                  if (!selectedFile) {
                    setQueryImage(null);
                    return;
                  }
                  setQueryImage(URL.createObjectURL(selectedFile));
                }}
              />

              <button type="submit" disabled={isPostingQuery}>
                {isPostingQuery ? "Sending..." : "Send Query"}
              </button>

              {queryFeedback && (
                <p className="query-feedback-text">{queryFeedback}</p>
              )}
            </form>

            <h3>Your Previous Queries</h3>

            <div className="query-toolbar">
              <input
                type="text"
                placeholder="Search by issue, category, or priority"
                value={querySearchText}
                onChange={(e) => setQuerySearchText(e.target.value)}
              />

              <select
                value={queryFilterStatus}
                onChange={(e) => setQueryFilterStatus(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Replied">Replied</option>
              </select>

              <select
                value={querySortBy}
                onChange={(e) => setQuerySortBy(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="priority">Priority First</option>
              </select>
            </div>

            {filteredQueries.map((q) => (
              <div key={q.id} className="query-card advanced-card">
                <div className="query-header">
                  <span className={`status ${(q.status || "Pending").toLowerCase()}`}>
                    {q.status}
                  </span>
                  <small>{q.createdAt}</small>
                </div>

                <div className="query-meta-row">
                  <span className="meta-pill">{q.category || QUERY_CATEGORIES[0]}</span>
                  <span className="meta-pill priority-pill">{q.priority || "Medium"}</span>
                  <span className="meta-pill">{q.fieldLocation || profile.location}</span>
                </div>

                <p><strong>Problem:</strong> {q.question}</p>

                {q.image && (
                  <img
                    src={q.image}
                    alt="Crop"
                    className="query-image"
                  />
                )}

                <div className="reply-box">
                  <strong>Expert Reply:</strong>
                  <p>{q.reply || "Waiting for expert response..."}</p>
                  <div className="expert-suggestion-box">
                    <strong>Expert Suggestion:</strong>
                    <p>{getExpertSuggestion(q.category)}</p>
                  </div>
                </div>
              </div>
            ))}

            {filteredQueries.length === 0 && (
              <div className="query-card advanced-card">
                No queries match your selected filters.
              </div>
            )}
          </>
        )}

        {/* DIRECT SALES */}
        {activeSection === "direct-sales" && (
          <>
            <h2>Direct Crop Sales</h2>

            <div className="report-card direct-sales-intro">
              <h4>Sell directly without vendor involvement</h4>
              <p>
                Publish your crop listings and connect straight with buyers, so you can keep better profits from every sale.
              </p>
              <div className="report-detail-row">
                <span>Current Lead Seller Account</span>
                <strong>{profile.name}</strong>
              </div>
            </div>

            <form onSubmit={postDirectSaleListing} className="query-form advanced-form direct-sales-form">
              <div className="query-option-grid">
                <label>
                  Crop Name
                  <input
                    type="text"
                    placeholder="e.g., Tomato"
                    value={saleCropName}
                    onChange={(e) => setSaleCropName(e.target.value)}
                    required
                  />
                </label>

                <label>
                  Quantity
                  <input
                    type="text"
                    placeholder="e.g., 500 kg"
                    value={saleQuantity}
                    onChange={(e) => setSaleQuantity(e.target.value)}
                    required
                  />
                </label>
              </div>

              <div className="query-option-grid">
                <label>
                  Price Per Unit
                  <input
                    type="text"
                    placeholder="e.g., ₹28 / kg"
                    value={salePricePerUnit}
                    onChange={(e) => setSalePricePerUnit(e.target.value)}
                    required
                  />
                </label>

                <label>
                  Pickup Location
                  <input
                    type="text"
                    placeholder={`Default: ${profile.location}`}
                    value={saleLocation}
                    onChange={(e) => setSaleLocation(e.target.value)}
                  />
                </label>
              </div>

              <div className="query-option-grid">
                <label>
                  Harvest Date
                  <input
                    type="date"
                    value={saleHarvestDate}
                    onChange={(e) => setSaleHarvestDate(e.target.value)}
                  />
                </label>

                <label>
                  Notes for Buyers
                  <input
                    type="text"
                    placeholder="Quality, pickup timing, packaging..."
                    value={saleNotes}
                    onChange={(e) => setSaleNotes(e.target.value)}
                  />
                </label>
              </div>

              <button type="submit" disabled={isPublishingSale}>
                {isPublishingSale ? "Publishing..." : "Publish Direct Sale"}
              </button>

              {salesFeedback && <p className="query-feedback-text">{salesFeedback}</p>}
            </form>

            <h3>My Active Direct Listings</h3>

            {directSalesListings.length === 0 && (
              <div className="query-card advanced-card">
                No active listings yet. Publish your first crop listing to start direct selling.
              </div>
            )}

            <div className="report-grid">
              {directSalesListings.map((listing) => (
                <div key={listing.id} className="report-card direct-sale-card">
                  <h4>{listing.cropName}</h4>
                  <div className="report-detail-row">
                    <span>Quantity</span>
                    <strong>{listing.quantity}</strong>
                  </div>
                  <div className="report-detail-row">
                    <span>Price</span>
                    <strong>{listing.pricePerUnit}</strong>
                  </div>
                  <div className="report-detail-row">
                    <span>Location</span>
                    <strong>{listing.location}</strong>
                  </div>
                  <div className="report-detail-row">
                    <span>Harvest Date</span>
                    <strong>{listing.harvestDate}</strong>
                  </div>
                  <div className="report-detail-row">
                    <span>Seller</span>
                    <strong>{listing.seller}</strong>
                  </div>

                  <p className="direct-sale-notes">{listing.notes}</p>
                  <small>Posted: {listing.createdAt}</small>

                  <button
                    type="button"
                    className="btn-secondary direct-sale-remove-btn"
                    disabled={isUpdatingSaleId === listing.id}
                    onClick={() => editDirectSaleListing(listing)}
                  >
                    {isUpdatingSaleId === listing.id ? "Updating..." : "Update Listing"}
                  </button>

                  <button
                    type="button"
                    className="btn-secondary direct-sale-remove-btn"
                    disabled={isDeletingSaleId === listing.id}
                    onClick={() => removeDirectSaleListing(listing.id)}
                  >
                    {isDeletingSaleId === listing.id ? "Removing..." : "Remove Listing"}
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* REPORTS */}
        {activeSection === "reports" && (
          <>
            <h2>Performance Overview</h2>

            <div className="report-toolbar">
              <label>
                Report Period
                <select
                  value={reportPeriod}
                  onChange={(e) => setReportPeriod(e.target.value)}
                >
                  {REPORT_PERIODS.map((period) => (
                    <option key={period} value={period}>
                      {period}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="report-grid">
              <ReportCard title="Total Submissions" value={displayTotalQueries} />
              <ReportCard title="Resolved Cases" value={displayRepliedQueries} />
              <ReportCard title="Pending Cases" value={displayPendingQueries} />
              <ReportCard title="High Priority Cases" value={displayHighPriorityQueries} />
              <ReportCard title="Queries With Photo" value={displayQueriesWithImage} />
              <ReportCard
                title="Last Activity"
                value={new Date().toLocaleDateString()}
              />
            </div>

            <div className="report-grid">
              <div className="report-card">
                <h4>Category Breakdown ({reportPeriod})</h4>
                {displayCategorySummary.map((item) => (
                  <div key={item.category} className="report-detail-row">
                    <span>{item.category}</span>
                    <strong>{item.count}</strong>
                  </div>
                ))}
              </div>

              <div className="report-card">
                <h4>Query Insights</h4>
                <div className="report-detail-row">
                  <span>Response Rate</span>
                  <strong>
                    {hasQueryData
                      ? `${Math.round((repliedQueries / totalQueries) * 100)}%`
                      : `${ROUGH_FARMER_METRICS.responseRate}%`}
                  </strong>
                </div>
                <div className="report-detail-row">
                  <span>Open Requests</span>
                  <strong>{displayPendingQueries}</strong>
                </div>
                <div className="report-detail-row">
                  <span>Urgent Follow-ups Needed</span>
                  <strong>{displayHighPriorityQueries}</strong>
                </div>
              </div>
            </div>
          </>
        )}

        {/* NOTIFICATIONS */}
        {activeSection === "notifications" && (
          <>
            <h2>Recent Notifications</h2>

            {queries
              .filter(q => q.status === "Replied")
              .map(q => (
                <div key={q.id} className="notification-card">
                  🔔 Your query "{q.question}" has been answered.
                </div>
              ))}

            {repliedQueries === 0 && (
              <div className="notification-card">
                No new notifications.
              </div>
            )}
          </>
        )}

        {/* PROFILE */}
        {activeSection === "profile" && (
          <>
            <div className="profile-hero" aria-hidden="true">
              <img
                src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1200&q=80"
                alt=""
              />
            </div>

            <div className="report-card">
              <div className="report-detail-row">
                <span>Logged In As</span>
                <strong>{profile.name}</strong>
              </div>
              <div className="report-detail-row">
                <span>Lead Account For Direct Sales</span>
                <strong>{profile.email}</strong>
              </div>
            </div>

            <div className="profile-container">
              
              {/* Personal Information Card */}
              <div className="profile-card">
                <div className="profile-header">
                  <img
                    src={profile.avatar}
                    alt="Profile"
                    className="profile-avatar-large"
                  />
                  <div>
                    <h3>{profile.name}</h3>
                    <p className="profile-subtitle">Farmer</p>
                  </div>
                </div>

                <div className="profile-info-grid">
                  <div className="info-item">
                    <strong>📧 Email</strong>
                    <span>{profile.email}</span>
                  </div>
                  <div className="info-item">
                    <strong>📱 Phone</strong>
                    <span>{profile.phone}</span>
                  </div>
                  <div className="info-item">
                    <strong>📍 Location</strong>
                    <span>{profile.location}</span>
                  </div>
                  <div className="info-item">
                    <strong>🏡 Address</strong>
                    <span>{profile.address}</span>
                  </div>
                  <div className="info-item">
                    <strong>🌾 Farm Size</strong>
                    <span>{profile.farmSize}</span>
                  </div>
                  <div className="info-item">
                    <strong>📅 Member Since</strong>
                    <span>{profile.joinedDate}</span>
                  </div>
                </div>

                <button className="edit-btn" onClick={openEditProfile}>✏️ Edit Profile</button>
              </div>

              {/* Farm Details Card */}
              <div className="profile-card">
                <h3>🚜 Farm Information</h3>
                
                <div className="info-item">
                  <strong>Farming Experience</strong>
                  <span>{profile.farmingExperience}</span>
                </div>
                
                <div className="info-item">
                  <strong>Primary Crops</strong>
                  <div className="badge-container">
                    {profile.cropTypes.map((crop, idx) => (
                      <span key={idx} className="badge">{crop}</span>
                    ))}
                  </div>
                </div>

                <div className="info-item">
                  <strong>Languages</strong>
                  <span>{profile.language}</span>
                </div>

                <div className="progress-section">
                  <div className="progress-label">
                    <strong>Profile Completion</strong>
                    <span>{profile.completion}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${profile.completion}%` }}></div>
                  </div>
                </div>
              </div>

              {/* Activity Stats Card */}
              <div className="profile-card">
                <h3>📊 Activity Statistics</h3>
                
                <div className="stat-grid">
                  <div className="mini-stat">
                    <div className="mini-stat-value">{displayTotalQueries}</div>
                    <div className="mini-stat-label">Total Queries</div>
                  </div>
                  <div className="mini-stat">
                    <div className="mini-stat-value">{displayRepliedQueries}</div>
                    <div className="mini-stat-label">Resolved</div>
                  </div>
                  <div className="mini-stat">
                    <div className="mini-stat-value">{displayPendingQueries}</div>
                    <div className="mini-stat-label">Pending</div>
                  </div>
                </div>
              </div>

              {/* Achievements Card */}
              <div className="profile-card">
                <h3>🏆 Achievements</h3>
                
                <div className="achievement-list">
                  <div className="achievement-item">
                    <span className="achievement-icon">🌟</span>
                    <div>
                      <strong>Early Adopter</strong>
                      <p>Joined FarmConnect in 2024</p>
                    </div>
                  </div>
                  <div className="achievement-item">
                    <span className="achievement-icon">💬</span>
                    <div>
                      <strong>Active User</strong>
                      <p>Submitted {displayTotalQueries} queries</p>
                    </div>
                  </div>
                  <div className="achievement-item">
                    <span className="achievement-icon">✅</span>
                    <div>
                      <strong>Problem Solver</strong>
                      <p>{displayRepliedQueries} issues resolved</p>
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
                      <strong>Location</strong>
                      <input
                        type="text"
                        value={editedProfile.location || ""}
                        onChange={(e) => setEditedProfile({...editedProfile, location: e.target.value})}
                      />
                    </label>

                    <label>
                      <strong>Address</strong>
                      <input
                        type="text"
                        value={editedProfile.address || ""}
                        onChange={(e) => setEditedProfile({...editedProfile, address: e.target.value})}
                      />
                    </label>

                    <label>
                      <strong>Farm Size</strong>
                      <input
                        type="text"
                        value={editedProfile.farmSize || ""}
                        onChange={(e) => setEditedProfile({...editedProfile, farmSize: e.target.value})}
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

const StatCard = ({ title, value, icon }) => (
  <div className="stat-card advanced-stat">
    <div className="icon">{icon}</div>
    <div>
      <h4>{title}</h4>
      <h2>{value}</h2>
    </div>
  </div>
);

const ReportCard = ({ title, value }) => (
  <div className="report-card">
    <h4>{title}</h4>
    <h3>{value}</h3>
  </div>
);

export default FarmerDashboard;