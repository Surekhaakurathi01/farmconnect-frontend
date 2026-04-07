# Service Architecture Documentation

This document describes the detailed architecture of the FarmConnect frontend service layer.

## Overview

The service layer provides a unified abstraction for all data operations (fetch, create, update). This design enables:

1. **Decoupling**: UI components don't know about API details
2. **Reusability**: Same service used across multiple components
3. **Testability**: Services can be mocked for unit tests
4. **Flexibility**: Easy to switch between mock and real APIs
5. **Reliability**: Automatic fallback to localStorage when API unavailable

---

## Core Pattern

Every service follows this standardized pattern:

```javascript
import axios from "axios";

const VITE_API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const serviceApiClient = axios.create({
  baseURL: `${VITE_API_BASE_URL}/api/service`,
  timeout: 8000
});

// Public API: Async fetch operation
export const fetchData = async (defaultData = []) => {
  try {
    // 1. Try API
    const response = await serviceApiClient.get("/endpoint");
    return sanitizeData(response.data);
  } catch (error) {
    // 2. Fall back to localStorage
    const stored = readLocalData();
    if (stored.length > 0) return stored;
    
    // 3. Final fallback: defaults
    return defaultData;
  }
};

// Public API: Async create/update operation
export const createData = async (data) => {
  try {
    // 1. Try API
    const response = await serviceApiClient.post("/endpoint", data);
    
    // 2. Update localStorage cache
    const stored = readLocalData();
    const updated = [response.data.result, ...stored];
    writeLocalData(updated);
    
    return { success: true, data: response.data.result, all: updated };
  } catch (error) {
    // 3. Fallback: persist locally only
    const newItem = { id: Date.now(), ...data };
    const stored = readLocalData();
    const updated = [newItem, ...stored];
    writeLocalData(updated);
    
    return { success: true, data: newItem, all: updated };
  }
};

// Internal: Data sanitization
const sanitizeData = (data) => {
  // Normalize field names, set defaults, validate types
  return data.map(item => ({...}));
};

// Internal: localStorage helpers
const readLocalData = () => {
  try {
    const stored = localStorage.getItem("key_name");
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.warn("Failed to read from localStorage");
    return [];
  }
};

const writeLocalData = (data) => {
  try {
    localStorage.setItem("key_name", JSON.stringify(data));
  } catch (error) {
    console.warn("Failed to write to localStorage");
  }
};
```

### Error Handling

Services are **defensive** and never throw:

```javascript
export const operation = async (data) => {
  try {
    // Attempt API call
    const response = await apiClient.post("/endpoint", data);
    return response.data;
  } catch (error) {
    // Log but don't rethrow
    console.warn("API call failed:", error.message);
    
    // Fallback: use localStorage
    const cached = readLocalData();
    if (cached.length > 0) return cached;
    
    // Final fallback: return safe default
    return [];
  }
};
```

**Result**: Frontend continues working even if backend is unavailable.

---

## Service Files Breakdown

### 1. authService.js

**Domain**: Authentication & user sessions

**Public APIs**:

```javascript
export const normalizeEmail = (email) 
  // Converts email to lowercase

export const normalizeRole = (role)
  // Converts role to uppercase (FARMER, EXPERT, ADMIN, PUBLIC)

export const registerUser({ email, password, name, role, profile })
  // Try API registration → fall back to localStorage seeding
  // Returns: { user, token? }

export const loginUser({ email, password, role })
  // Try API login → fall back to demo user lookup
  // Returns: { user, token? }

export const ensureSeedUsers()
  // Initializes demo users if localStorage empty (for testing)
```

**localStorage Keys**: `user`

**API Client**: `baseURL: /api/auth`

**Special Features**:
- Automatic demo user seeding for offline testing
- Token support for JWT authentication
- Safe email/role normalization

### 2. farmerQueryService.js

**Domain**: Farmer query submissions & history

**Public APIs**:

```javascript
export const fetchFarmerQueries(queryExamples = [])
  // Fetch all farmer queries
  // Fallback: localStorage → seed with examples
  // Returns: Array of query objects

export const submitFarmerQuery({ queryText, queryImage, category, priority, 
                                 fieldLocation, defaultLocation })
  // Submit new query
  // Fallback: persist to localStorage
  // Returns: { success, updatedQueries }
```

**localStorage Keys**: `queries_Farmer`

**API Endpoints**: 
- `GET /api/farmer/queries`
- `POST /api/farmer/queries`

**Special Features**:
- Auto-seeds demo queries if empty
- Query ID generation with timestamps
- Status tracking (Pending → Replied)
- Image support (URLs only)

### 3. expertQueryService.js

**Domain**: Expert operations (viewing queries, replying, publishing suggestions)

**Public APIs**:

```javascript
export const fetchExpertQueries(queryExamples = [])
  // Fetch farmer queries (expert view)
  // Used by both ExpertDashboard and AdminDashboard

export const submitQueryReply(queryId, replyText)
  // Submit expert reply to farmer query
  // Updates: query.reply, query.status = "Replied"

export const fetchExpertSuggestions(defaultSuggestions = [])
  // Fetch all expert advisory tips

export const createExpertSuggestion({ title, category, suggestion }, 
                                     expertName = "Anonymous Expert")
  // Create new suggestion with metadata
  // Auto-adds: expert name, date, like count

export const updateSuggestionLikes(suggestionId, increment = 1)
  // Increment likes counter
```

**localStorage Keys**: `queries_Farmer`, `expert_suggestions`

**API Endpoints**:
- `GET /api/expert/queries`
- `POST /api/expert/queries/{id}/reply`
- `GET /api/expert/suggestions`
- `POST /api/expert/suggestions`
- `PATCH /api/expert/suggestions/{id}/likes`

**Special Features**:
- Query reply templates for experts
- Like/engagement tracking
- Automatic timestamp and metadata

### 4. adminService.js

**Domain**: System administration (metrics, users, announcements)

**Public APIs**:

```javascript
export const fetchAdminMetrics(roughMetrics = {})
  // Fetch system-wide metrics
  // Metric types: totalUsers, activeUsers, totalQueries, systemHealth

export const fetchPlatformUsers(defaultUsers = [])
  // Fetch all platform users with roles and status

export const updateUserStatus(userId, newStatus)
  // Toggle user Active ↔ Inactive
  // Returns: { success, updatedUsers }

export const exportUsersToCSV(users)
  // Generate CSV export of users
  // Returns: CSV string

export const fetchAnnouncements(defaultAnnouncements = [])
  // Fetch all system announcements

export const createAnnouncement({ title, target, status, content })
  // Create new announcement
  // Returns: { success, announcement, allAnnouncements }

export const updateAnnouncement(announcementId, updates)
  // Update announcement (title, status, etc.)
  // Returns: { success, updatedAnnouncements }
```

**localStorage Keys**: `admin_users`, `admin_announcements`

**API Endpoints**:
- `GET /api/admin/metrics`
- `GET /api/admin/users`
- `PATCH /api/admin/users/{id}/status`
- `GET /api/admin/announcements`
- `POST /api/admin/announcements`
- `PATCH /api/admin/announcements/{id}`

**Special Features**:
- Metrics normalization (always returns consistent shape)
- CSV export support
- Bulk user management

### 5. publicPortalService.js

**Domain**: Public-facing features (tips, marketplace, discussions)

**Public APIs**:

```javascript
export const fetchPublicPortalData(queryExamples = [])
  // Fetch all public data: tips, opportunities, initiatives
  // Single call loads all public content

export const createPublicDiscussion({ title, message, author })
  // Create community discussion
  // Fallback: persist to localStorage

export const createCropPurchaseRequest({ cropping, buyerDetails, quantity })
  // Record crop purchase intent
  // Updates: listings, orders tracking
```

**localStorage Keys**: `public_discussions`, `direct_crop_sales`, `public_crop_orders`

**API Endpoints**:
- `GET /api/public/data`
- `POST /api/public/discussions`
- `POST /api/public/crop-orders`

---

## Data Flow Example: Query Submission

### With Backend (Happy Path)

```
User submits query in FarmerDashboard
    ↓
Component calls: submitFarmerQuery({ queryText, image, ... })
    ↓
Service: POST /api/farmer/queries with payload
    ↓
Backend: Stores in database, returns { id, ...query }
    ↓
Service: Updates localStorage cache "queries_Farmer"
    ↓
Component: Receives { success: true, updatedQueries }
    ↓
UI: Updates query list, shows success message
```

### Without Backend (Fallback)

```
User submits query in FarmerDashboard
    ↓
Component calls: submitFarmerQuery({ queryText, image, ... })
    ↓
Service: Tries POST to API → NETWORK ERROR
    ↓
Catch block: Falls back to localStorage
    ↓
Service: Creates local query { id: Date.now(), ...data }
    ↓
Service: Writes to localStorage "queries_Farmer"
    ↓
Component: Receives { success: true, updatedQueries }
    ↓
UI: Updates query list, shows success message (user doesn't know it's offline)
```

### Data Persistence

```
User closes browser
    ↓
Data remains in localStorage
    ↓
User reopens browser → logs in → navigates to dashboard
    ↓
Service: fetchFarmerQueries() checks localStorage first
    ↓
Returns cached queries immediately (no API wait)
    ↓
Service: (simultaneously) attempts fresh API call
    ↓
If API succeeds: Update cache with latest data
If API fails: Use cached data
```

---

## Sanitization & Normalization

Each service includes sanitization to ensure data consistency:

### Example: Query Sanitization

```javascript
const sanitizeQuery = (query) => ({
  // Ensure required fields exist with defaults
  id: query.id,
  question: query.question || query.queryText || "",
  image: query.image || "",
  category: query.category || "General",
  priority: query.priority || "Medium",
  fieldLocation: query.fieldLocation || query.queryLocation || "",
  reply: query.reply || "",
  status: query.status || "Pending",
  createdAt: query.createdAt || new Date().toISOString(),
  
  // Preserve any additional fields from backend
  ...query
});
```

**Benefits**:
- Backend can return extra fields (ignored gracefully)
- Backend can omit fields (defaults provided)
- Frontend doesn't crash on unexpected shapes
- Easy to add new fields later

---

## Code Splitting Integration

Services are automatically code-split with their components:

```
dist/
├── index-xxx.js (201 KB gzipped)
│   ├── authService.js          ← Core auth (always loaded)
│   ├── App.jsx                 ← Router setup
│   ├── Login.jsx               ← Auth UI
│   └── public routes
│
├── chunk-farmer-xxx.js (22 KB gzipped - LAZY LOADED)
│   ├── FarmerDashboard.jsx
│   └── farmerQueryService.js   ← Only loaded when farmer logs in
│
├── chunk-expert-xxx.js (8 KB gzipped - LAZY LOADED)
│   ├── ExpertDashboard.jsx
│   └── expertQueryService.js   ← Only loaded when expert logs in
│
└── chunk-admin-xxx.js (131 KB gzipped - LAZY LOADED)
    ├── AdminDashboard.jsx
    ├── adminService.js         ← Only loaded when admin logs in
    └── expertQueryService.js  ← Reused for queries
```

**Result**: Users only download code they need.

---

## Testing Services

### Unit Test Template

```javascript
import { submitFarmerQuery, fetchFarmerQueries } from './farmerQueryService';

describe('farmerQueryService', () => {
  
  // Mock successful API
  it('should fetch queries from API', async () => {
    // Mock axios response
    apiClient.get = jest.fn().mockResolvedValue({
      data: [{ id: 1, question: "Test?" }]
    });
    
    const result = await fetchFarmerQueries();
    expect(result).toHaveLength(1);
  });
  
  // Mock API failure → localStorage
  it('should fall back to localStorage on API failure', async () => {
    // Mock axios error
    apiClient.get = jest.fn().mockRejectedValue(new Error("Network"));
    
    // Mock localStorage data
    localStorage.setItem('queries_Farmer', JSON.stringify([
      { id: 1, question: "Cached?" }
    ]));
    
    const result = await fetchFarmerQueries();
    expect(result[0].question).toBe("Cached?");
  });
  
  // Test submission
  it('should submit query to API', async () => {
    const query = { queryText: "Help!", ... };
    const result = await submitFarmerQuery(query);
    
    expect(result.success).toBe(true);
    expect(result.updatedQueries).toContainEqual(query);
  });
  
});
```

---

## Performance Considerations

### Caching Strategy

- **Read-only operations** (fetch): Checked in localStorage first for instant load
- **Write operations** (create/update): API-first, then cache update
- **Cache invalidation**: Manual refresh button or time-based (optional)

### Bundle Size Impact

Services add ~600 bytes each (gzipped). Total: ~3KB for all 5 services.

### Network Optimization

- **Timeout**: 8 seconds per request (configurable)
- **Retries**: Not implemented (fallback to localStorage instead)
- **Concurrent requests**: Multiple services can fetch simultaneously

---

## Migration Guide: Mock → Real API

### Phase 1: API-First with Fallback (Current)
- ✅ Backend optional
- ✅ Demo data seeds automatically
- ✅ All features work offline

### Phase 2: Backend Required
To enforce backend-only mode:

```javascript
// In service file
export const fetchData = async (defaults = []) => {
  try {
    const response = await apiClient.get("/endpoint");
    return sanitizeData(response.data);
  } catch (error) {
    // Remove fallback, raise error instead
    throw new Error("Backend API required but unreachable");
  }
};
```

### Phase 3: Advanced (Pagination, Filtering)
Add query parameters:

```javascript
export const fetchQueries = async (filters = {}) => {
  const params = new URLSearchParams({
    category: filters.category || "All",
    status: filters.status || "All",
    page: filters.page || 1,
    limit: filters.limit || 10
  });
  
  const response = await apiClient.get(`/queries?${params}`);
  return response.data.queries;
};
```

---

## Security Notes

### Frontend-Only Limitations

1. **No authentication validation**: Services trust localStorage `user` object
   - Backend MUST validate tokens on every request
   - Never trust JWT/token from localStorage

2. **No encryption**: localStorage is plain text
   - Never store sensitive data like passwords
   - Tokens should be short-lived

3. **XSS Vulnerability**: If compromised
   - Attacker can steal tokens from localStorage
   - Use `localhost` for development, `https` for production
   - Consider `HttpOnly` cookies for tokens (backend enhancement)

### Recommendations

1. **Session Management**:
   - Implement token refresh (backend)
   - Set short expiration (15-60 minutes)
   - Log out on 401 Unauthorized

2. **CORS Configuration**:
   - Only allow frontend domain
   - Don't use `Access-Control-Allow-Origin: *`

3. **API Security**:
   - All endpoints should validate user permissions
   - Implement rate limiting
   - Log all API access

---

## Summary

| Aspect | Details |
|--------|---------|
| **Pattern** | API-first with localStorage fallback |
| **Services** | 5 domain-specific services |
| **Fallback** | Automatic when API unavailable |
| **Caching** | localStorage-based persistence |
| **Error** | Defensive: always return safe defaults |
| **Performance** | ~3KB total, code-split with components |
| **Testing** | Easily mockable for unit tests |
| **Migration** | Seamless toggle between mock/real backends |

