import { apiClient, extractResponseData } from "./apiClient";

const normalizeQueryStatus = (status) => {
  const normalized = String(status || "").toUpperCase();

  if (normalized === "REPLIED" || normalized === "RESOLVED" || normalized === "ANSWERED") {
    return "Replied";
  }

  return "Pending";
};

const buildSeedQueries = (queryExamples = []) => {
  return queryExamples.map((item, index) => ({
    id: Date.now() - (index + 1) * 100000,
    question: item.question,
    image: null,
    category: item.category,
    priority: item.priority,
    fieldLocation: item.fieldLocation,
    reply: index === 0
      ? "Apply recommended fungicide in the evening and remove highly affected leaves."
      : "",
    status: index === 0 ? "Replied" : "Pending",
    createdAt: new Date(Date.now() - (index + 1) * 86400000).toLocaleString(),
  }));
};

const sanitizeQuery = (query = {}) => ({
  id: query.id || Date.now(),
  question: query.question || query.queryText || "",
  image: query.image || null,
  category: query.category || "Pest Control",
  priority: query.priority || "Medium",
  fieldLocation: query.fieldLocation || "Not specified",
  reply:
    query.reply ||
    query.expertReply ||
    query.answer ||
    query.response ||
    query.expertResponse ||
    query.solution ||
    "",
  status: normalizeQueryStatus(query.status),
  createdAt: query.createdAt || new Date().toLocaleString(),
});

const extractList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.adviceRequests)) return data.adviceRequests;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.rows)) return data.rows;
  return [];
};

const readLocalQueries = () => {
  try {
    const stored = localStorage.getItem("queries_Farmer");
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed.map(sanitizeQuery) : [];
  } catch {
    return [];
  }
};

const writeLocalQueries = (queries) => {
  try {
    localStorage.setItem("queries_Farmer", JSON.stringify(queries));
  } catch {
    // Ignore local cache write errors; UI should still continue.
  }
};

export const fetchFarmerQueries = async (farmerId, queryExamples = []) => {
  try {
    // Backend infers farmerId from authenticated user
    const response = await apiClient.get("/api/farmer/advice-requests");
    const remoteQueries = extractList(extractResponseData(response)).map(sanitizeQuery);
    if (remoteQueries.length > 0) {
      writeLocalQueries(remoteQueries);
      return remoteQueries;
    }
  } catch {
    // Fallback handled below.
  }

  const localQueries = readLocalQueries();
  if (localQueries.length > 0) {
    return localQueries;
  }

  const seedQueries = buildSeedQueries(queryExamples);
  if (seedQueries.length > 0) {
    writeLocalQueries(seedQueries);
  }

  return seedQueries;
};

export const submitFarmerQuery = async ({ farmerId, queryText, queryImage, queryCategory, queryPriority, queryLocation, defaultLocation }) => {
  const payload = {
    question: queryText.trim(),
    image: queryImage,
    category: queryCategory,
    priority: queryPriority,
    fieldLocation: queryLocation.trim() || defaultLocation,
  };

  try {
    // Backend infers farmerId from authenticated user
    const response = await apiClient.post("/api/farmer/advice-requests", payload);
    const createdQuery = sanitizeQuery(extractResponseData(response) || payload);
    const updatedLocalQueries = [createdQuery, ...readLocalQueries()];
    writeLocalQueries(updatedLocalQueries);

    return {
      createdQuery,
    };
  } catch {
    const createdQuery = sanitizeQuery({
      ...payload,
      id: Date.now(),
      createdAt: new Date().toLocaleString(),
      status: "Pending",
      reply: "",
    });

    const updatedLocalQueries = [createdQuery, ...readLocalQueries()];
    writeLocalQueries(updatedLocalQueries);

    return {
      createdQuery,
    };
  }
};

// ============ FARMER PROFILE ============

/**
 * Get farmer profile
 */
export const getFarmerProfile = async () => {
  try {
    const response = await apiClient.get("/api/farmer/profile");
    return extractResponseData(response);
  } catch (error) {
    return { success: false, message: error?.response?.data?.message || "Failed to fetch farmer profile" };
  }
};

/**
 * Create or update farmer profile
 */
export const updateFarmerProfile = async (profileData) => {
  try {
    const response = await apiClient.post("/api/farmer/profile", profileData);
    return extractResponseData(response);
  } catch (error) {
    return { success: false, message: error?.response?.data?.message || "Failed to update farmer profile" };
  }
};
