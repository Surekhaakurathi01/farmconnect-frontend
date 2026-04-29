import { apiClient, extractResponseData } from "./apiClient";

const normalizeQueryStatus = (status) => {
  const normalized = String(status || "").toUpperCase();

  if (normalized === "REPLIED" || normalized === "RESOLVED" || normalized === "ANSWERED") {
    return "Replied";
  }

  return "Pending";
};

// ============ EXPERT QUERIES ============

/**
 * Fetch all farmer queries visible to experts (expert view of farmer queries)
 * API-first with localStorage fallback
 */
export const fetchExpertQueries = async (queryExamples = []) => {
  try {
    const response = await apiClient.get("/api/expert/advice-requests");
    const data = unwrapApiPayload(extractResponseData(response));
    const normalized = sanitizeQueries(extractList(data));
    // Keep local cache aligned with backend, including empty states.
    writeLocalQueries(normalized);
    return normalized;
  } catch {
    // Fallback handled below.
  }

  const localQueries = readLocalQueries();
  if (localQueries.length > 0) {
    return localQueries;
  }

  if (Array.isArray(queryExamples) && queryExamples.length > 0) {
    const seeded = buildSeedQueries(queryExamples);
    writeLocalQueries(seeded);
    return seeded;
  }

  return [];
};

export const fetchPendingExpertQueries = async () => {
  const response = await apiClient.get("/api/expert/advice-requests/pending");
  return sanitizeQueries(extractList(unwrapApiPayload(extractResponseData(response))));
};

export const fetchExpertOwnAdvice = async (expertId) => {
  // Backend infers expertId from authenticated user
  const response = await apiClient.get("/api/expert/advice/expert");
  return sanitizeQueries(extractList(unwrapApiPayload(extractResponseData(response))));
};

export const deleteExpertQuery = async (queryId) => {
  await apiClient.delete(`/api/expert/advice-requests/${queryId}`);
  const queries = readLocalQueries();
  const updated = queries.filter((q) => q.id !== queryId);
  writeLocalQueries(updated);
  return { success: true, updatedQueries: updated };
};

/**
 * Submit an expert reply to a farmer query
 */
export const submitQueryReply = async (queryId, replyText) => {
  const trimmedReply = String(replyText || "").trim();
  if (!trimmedReply) {
    return { success: false, updatedQueries: readLocalQueries() };
  }

  try {
    await trySubmitReply(queryId, trimmedReply);

    // Re-fetch from backend so UI reflects real DB state.
    const updated = await fetchExpertQueries();
    writeLocalQueries(updated);

    return { success: true, updatedQueries: updated };
  } catch (error) {
    return {
      success: false,
      updatedQueries: readLocalQueries(),
      message:
        error?.response?.data?.message ||
        error?.message ||
        "Reply could not be saved to database.",
    };
  }
};

// ============ EXPERT SUGGESTIONS ============

/**
 * Fetch all expert suggestions
 * API-first with localStorage fallback + default fallback
 */
export const fetchExpertSuggestions = async (defaultSuggestions = []) => {
  const stored = readLocalSuggestions();
  if (stored.length > 0) {
    return stored;
  }

  if (Array.isArray(defaultSuggestions) && defaultSuggestions.length > 0) {
    writeLocalSuggestions(defaultSuggestions);
    return defaultSuggestions;
  }

  return [];
};

/**
 * Create a new expert suggestion/advisory tip
 */
export const createExpertSuggestion = async (suggestionData, expertName = "Anonymous Expert") => {
  const {
    title,
    category = "Pest Control",
    suggestion,
    ...rest
  } = suggestionData;
  
  const payload = {
    title: title.trim(),
    category,
    suggestion: suggestion.trim(),
    expert: expertName,
    date: new Date().toISOString().split('T')[0],
    likes: 0,
    ...rest
  };
  
  try {
    const stored = readLocalSuggestions();
    const newSuggestion = {
      id: Date.now(),
      ...payload,
    };
    const updated = [newSuggestion, ...stored];
    writeLocalSuggestions(updated);

    return { success: true, suggestion: newSuggestion, allSuggestions: updated };
  } catch {
    const newSuggestion = {
      id: Date.now(),
      ...payload
    };
    
    const stored = readLocalSuggestions();
    const updated = [newSuggestion, ...stored];
    writeLocalSuggestions(updated);
    
    return { success: true, suggestion: newSuggestion, allSuggestions: updated };
  }
};

/**
 * Update suggestion likes
 */
export const updateSuggestionLikes = async (suggestionId, increment = 1) => {
  const stored = readLocalSuggestions();
  const updated = stored.map(s =>
    s.id === suggestionId ? { ...s, likes: Math.max((s.likes || 0) + increment, 0) } : s
  );
  writeLocalSuggestions(updated);

  return { success: true, updatedSuggestions: updated };
};

// ============ EXPERT PROFILE ============

/**
 * Get expert profile
 */
export const getExpertProfile = async () => {
  try {
    const response = await apiClient.get("/api/expert/profile");
    return extractResponseData(response);
  } catch (error) {
    return { success: false, message: error?.response?.data?.message || "Failed to fetch expert profile" };
  }
};

/**
 * Create or update expert profile
 */
export const updateExpertProfile = async (profileData) => {
  try {
    const response = await apiClient.post("/api/expert/profile", profileData);
    return extractResponseData(response);
  } catch (error) {
    return { success: false, message: error?.response?.data?.message || "Failed to update expert profile" };
  }
};

// ============ HELPERS ============

const sanitizeQueries = (queries) => {
  if (!Array.isArray(queries)) return [];
  return queries.map(q => ({
    ...q,
    id:
      q.id ||
      q.requestId ||
      q.adviceRequestId ||
      `${q.createdAt || "no-date"}-${q.question || q.queryText || q.query || "query"}`,
    question: q.question || q.queryText || q.query || q.problem || q.description || "",
    image: q.image || "",
    category: q.category || "General",
    priority: q.priority || "Medium",
    fieldLocation: q.fieldLocation || q.queryLocation || "",
    reply:
      q.reply ||
      q.expertReply ||
      q.answer ||
      q.response ||
      q.expertResponse ||
      q.solution ||
      "",
    status: normalizeQueryStatus(q.status),
    createdAt: q.createdAt || new Date().toISOString(),
  }));
};

const extractList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.adviceRequests)) return data.adviceRequests;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.rows)) return data.rows;
  return [];
};

const unwrapApiPayload = (data) => {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data.data) || typeof data.data === "object") {
    return data.data;
  }

  if (Array.isArray(data.result) || typeof data.result === "object") {
    return data.result;
  }

  if (Array.isArray(data.payload) || typeof data.payload === "object") {
    return data.payload;
  }

  return data;
};

const trySubmitReply = async (queryId, trimmedReply) => {
  const endpoint = `/api/expert/advice-requests/${queryId}/reply`;
  const attempts = [
    () =>
      apiClient.put(endpoint, {
        reply: trimmedReply,
        expertReply: trimmedReply,
        answer: trimmedReply,
        response: trimmedReply,
      }),
    () =>
      apiClient.put(endpoint, {
        response: trimmedReply,
      }),
    () =>
      apiClient.put(endpoint, null, {
        params: {
          reply: trimmedReply,
          response: trimmedReply,
          expertReply: trimmedReply,
        },
      }),
    () =>
      apiClient.post(endpoint, {
        reply: trimmedReply,
        response: trimmedReply,
      }),
    () =>
      apiClient.patch(endpoint, {
        reply: trimmedReply,
        response: trimmedReply,
      }),
  ];

  let lastError = null;
  for (const attempt of attempts) {
    try {
      await attempt();
      return;
    } catch (error) {
      lastError = error;
      const status = Number(error?.response?.status || 0);
      if (status === 401 || status === 403) {
        throw error;
      }
    }
  }

  throw lastError || new Error("Failed to submit reply to backend.");
};

const sanitizeSuggestions = (suggestions) => {
  if (!Array.isArray(suggestions)) return [];
  return suggestions.map(s => ({
    id: s.id,
    title: s.title || "",
    category: s.category || "Pest Control",
    suggestion: s.suggestion || "",
    expert: s.expert || "Expert",
    date: s.date || new Date().toISOString().split('T')[0],
    likes: s.likes || 0,
    ...s
  }));
};

const buildSeedQueries = (queryExamples) => {
  return queryExamples.map((ex, idx) => ({
    id: `seed-query-${idx}-${Date.now()}`,
    question: ex.queryText || ex.question || "",
    image: ex.queryImage || ex.image || "",
    category: ex.queryCategory || ex.category || "General",
    priority: ex.queryPriority || ex.priority || "Medium",
    fieldLocation: ex.queryLocation || ex.fieldLocation || "",
    reply: "",
    status: "Pending",
    createdAt: new Date(Date.now() - (idx * 24 * 60 * 60 * 1000)).toISOString()
  }));
};

const readLocalQueries = () => {
  try {
    const stored = localStorage.getItem("queries_Farmer");
    if (stored) {
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? sanitizeQueries(parsed) : [];
    }
  } catch (error) {
    console.warn("Failed to read local queries:", error);
  }
  return [];
};

const writeLocalQueries = (queries) => {
  try {
    localStorage.setItem("queries_Farmer", JSON.stringify(queries));
  } catch (error) {
    console.warn("Failed to write local queries:", error);
  }
};

const readLocalSuggestions = () => {
  try {
    const stored = localStorage.getItem("expert_suggestions");
    if (stored) {
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? sanitizeSuggestions(parsed) : [];
    }
  } catch (error) {
    console.warn("Failed to read local suggestions:", error);
  }
  return [];
};

const writeLocalSuggestions = (suggestions) => {
  try {
    localStorage.setItem("expert_suggestions", JSON.stringify(suggestions));
  } catch (error) {
    console.warn("Failed to write local suggestions:", error);
  }
};
