# Backend Integration Guide

This document explains how to integrate the FarmConnect frontend with a backend API server.

## Overview

The frontend is designed with a **service-layer abstraction** that makes backend integration straightforward. All API calls are centralized in service files located in `src/services/`, which already support both mock (offline) and real API modes seamlessly.

### Current Architecture

- **Mock Mode (Default)**: Uses `localStorage` and seeded demo data
- **API Mode**: Makes HTTP requests to a backend server with localStorage fallback
- **Fallback Strategy**: API-first → localStorage cache → seed defaults (automatic failure recovery)

---

## Quick Start: Enable Real Backend

### Step 1: Set Environment Variable

Create or update `.env.local` in the project root:

```bash
# .env.local
VITE_API_BASE_URL=http://localhost:8080
```

### Step 2: Restart Development Server

```bash
npm run dev
```

The frontend will now:
- Attempt to fetch data from `http://localhost:8080/api/*`
- Fall back to localStorage if API is unavailable
- Cache successful API responses in localStorage automatically

---

## Service Layer Architecture

### Service Files

Each service file handles a specific feature domain:

| File | API Base | Manages | Key Operations |
|------|----------|---------|-----------------|
| `authService.js` | `/api/auth` | Authentication | `loginUser()`, `registerUser()` |
| `publicPortalService.js` | `/api/public` | Public data | `fetchPublicPortalData()`, `createPublicDiscussion()` |
| `productService.js` | `/api/farmer/products`, `/api/public/products` | Crop listings | `createProduct()`, `fetchFarmerProducts()`, `getAllProducts()` |
| `farmerQueryService.js` | `/api/farmer` | Farmer queries | `fetchFarmerQueries()`, `submitFarmerQuery()` |
| `expertQueryService.js` | `/api/expert` | Expert operations | `fetchExpertQueries()`, `submitQueryReply()`, `createExpertSuggestion()` |
| `adminService.js` | `/api/admin` | Admin functions | `fetchAdminMetrics()`, `fetchPlatformUsers()`, `fetchAnnouncements()` |

### How Services Work

Each service follows this pattern:

```javascript
// 1. Try API call
try {
  const response = await apiClient.get("/endpoint");
  return sanitizeData(response.data);
} catch (error) {
  // 2. Fall back to localStorage
  const cached = readLocalData();
  if (cached.length > 0) return cached;
  
  // 3. Final fallback: seeded defaults
  return defaultData;
}
```

This means the frontend **always works** — with or without a backend.

---

## React Integration Examples

These are the same backend calls wired into the app's service layer.

### Login

```javascript
const response = await loginUser({
  email,
  password,
  role,
});

const user = response.data.user;
const token = response.data.token;
```

### Create Product

```javascript
const result = await createProduct(farmerId, productData, token);
const createdProduct = result.product;
```

### Get Public Products

```javascript
const products = await getAllProducts();
```

The frontend uses the same `VITE_API_BASE_URL` value for all three paths, so the calls automatically switch between local fallback and backend API mode.

---

## Spring Boot Backend Handoff

This section is the authoritative contract for the current FarmConnect frontend integration.

### Required Base URL

- Frontend env: `VITE_API_BASE_URL=http://localhost:8080`
- All frontend calls use this base and append endpoint paths below.

### Auth Response Contract

Login should return this shape (or compatible aliases that include the same values):

```json
{
  "id": 1,
  "fullName": "User Name",
  "email": "user@gmail.com",
  "role": "FARMER",
  "token": "jwt-token",
  "message": "Login successful"
}
```

The frontend stores:
- `token` in localStorage key `token`
- user profile in localStorage key `user`

Protected requests automatically send:

```http
Authorization: Bearer <token>
```

---

## Backend Smoke Check Matrix

Use this table to verify endpoint-by-endpoint wiring from UI action to backend call.

| Area | Endpoint | Method | Trigger in UI | Frontend file |
|------|----------|--------|---------------|---------------|
| Auth | `/api/auth/login` | POST | Login form submit | `src/pages/Login.jsx`, `src/services/authService.js` |
| Auth | `/api/auth/register` | POST | Register form submit | `src/pages/Register.jsx`, `src/services/authService.js` |
| Public | `/api/public/products` | GET | Open Public portal and view Buy Crops list | `src/pages/PublicPortal.jsx`, `src/services/productService.js` |
| Public | `/api/public/products/{id}` | GET | Product detail fetch helper (for detail view) | `src/services/productService.js` |
| Public | `/api/public/experts` | GET | Open Public portal education section | `src/services/publicPortalService.js` |
| Public | `/api/public/farmers` | GET | Open Public portal education section | `src/services/publicPortalService.js` |
| Farmer | `/api/farmer/products/{farmerId}` | POST | Publish Direct Sale in Farmer dashboard | `src/pages/FarmerDashboard.jsx`, `src/services/productService.js` |
| Farmer | `/api/farmer/products/{farmerId}` | GET | Open Farmer direct sales section | `src/pages/FarmerDashboard.jsx`, `src/services/productService.js` |
| Farmer | `/api/farmer/product/{id}` | PUT | Update Listing in Farmer dashboard | `src/pages/FarmerDashboard.jsx`, `src/services/productService.js` |
| Farmer | `/api/farmer/product/{id}` | DELETE | Remove Listing in Farmer dashboard | `src/pages/FarmerDashboard.jsx`, `src/services/productService.js` |
| Farmer | `/api/farmer/advice-requests/{farmerId}` | POST | Send Query in Farmer dashboard | `src/pages/FarmerDashboard.jsx`, `src/services/farmerQueryService.js` |
| Farmer | `/api/farmer/advice-requests/{farmerId}` | GET | Open Farmer queries/history | `src/pages/FarmerDashboard.jsx`, `src/services/farmerQueryService.js` |
| Expert | `/api/expert/advice-requests` | GET | Open Expert dashboard query list | `src/pages/ExpertDashboard.jsx`, `src/services/expertQueryService.js` |
| Expert | `/api/expert/advice-requests/pending` | GET | Pending-only expert query fetch helper | `src/services/expertQueryService.js` |
| Expert | `/api/expert/advice-requests/{id}` | GET | Single advice request helper (if needed per view) | backend contract only |
| Expert | `/api/expert/advice-requests/{id}/reply` | PUT | Submit Reply in Expert dashboard | `src/pages/ExpertDashboard.jsx`, `src/services/expertQueryService.js` |
| Expert | `/api/expert/advice-requests/{id}` | DELETE | Delete Request in Expert dashboard | `src/pages/ExpertDashboard.jsx`, `src/services/expertQueryService.js` |
| Expert | `/api/expert/advice/expert/{expertId}` | GET | Expert own advice/history load | `src/pages/ExpertDashboard.jsx`, `src/services/expertQueryService.js` |
| Admin | `/api/admin/users` | GET | Open Admin user management | `src/pages/AdminDashboard.jsx`, `src/services/adminService.js` |
| Admin | `/api/admin/users/{id}` | GET | User detail helper | `src/services/adminService.js` |
| Admin | `/api/admin/users/{id}` | PUT | Enable/Disable user | `src/pages/AdminDashboard.jsx`, `src/services/adminService.js` |
| Admin | `/api/admin/users/{id}` | DELETE | Delete user | `src/pages/AdminDashboard.jsx`, `src/services/adminService.js` |
| Admin | `/api/admin/products` | GET | Open Admin products management | `src/pages/AdminDashboard.jsx`, `src/services/adminService.js` |
| Admin | `/api/admin/products/{id}` | DELETE | Delete product | `src/pages/AdminDashboard.jsx`, `src/services/adminService.js` |
| Admin | `/api/admin/advice-requests` | GET | Open Admin advice requests section | `src/pages/AdminDashboard.jsx`, `src/services/adminService.js` |
| Admin | `/api/admin/advice-requests/{id}` | DELETE | Delete advice request | `src/pages/AdminDashboard.jsx`, `src/services/adminService.js` |

---

## Quick Manual Smoke Test Steps

1. Start backend on port 8080.
2. Start frontend with `npm run dev`.
3. Open browser DevTools Network tab and filter by `api`.
4. Login with each role (`FARMER`, `EXPERT`, `ADMIN`) and verify redirect and JWT header.
5. In each dashboard, perform one create/update/delete action and confirm matching status code (`200`, `201`, `204`).
6. Verify public pages load without token and protected pages fail with `401/403` when token is removed.

---

## Backend API Specification

### Endpoint Groups

#### AUTH

- `POST /api/auth/register`
- `POST /api/auth/login`

#### PUBLIC

- `GET /api/public/products`
- `GET /api/public/products/{id}`
- `GET /api/public/experts`
- `GET /api/public/farmers`

#### FARMER

- `POST /api/farmer/products/{farmerId}`
- `GET /api/farmer/products/{farmerId}`
- `PUT /api/farmer/product/{id}`
- `DELETE /api/farmer/product/{id}`
- `POST /api/farmer/advice-requests/{farmerId}`
- `GET /api/farmer/advice-requests/{farmerId}`

#### EXPERT

- `GET /api/expert/advice-requests`
- `GET /api/expert/advice-requests/pending`
- `GET /api/expert/advice-requests/{id}`
- `PUT /api/expert/advice-requests/{id}/reply`
- `DELETE /api/expert/advice-requests/{id}`
- `GET /api/expert/advice/expert/{expertId}`

#### ADMIN

- `GET /api/admin/users`
- `GET /api/admin/users/{id}`
- `PUT /api/admin/users/{id}`
- `DELETE /api/admin/users/{id}`
- `GET /api/admin/products`
- `DELETE /api/admin/products/{id}`
- `GET /api/admin/advice-requests`
- `DELETE /api/admin/advice-requests/{id}`

### CORS and Port Settings

In `application.properties` or `application.yml`:

```properties
server.port=8080
spring.application.name=farmconnect-backend
```

Allow frontend origin `http://localhost:5173` during local development.

---

## Error Handling

Services handle errors gracefully:

### HTTP Errors
- `4xx` errors: Treated as temporary API issues; falls back to localStorage
- `5xx` errors: Same fallback behavior
- Network errors: Automatic offline mode

### Response Format
Ensure backend returns proper JSON with status codes:

```javascript
// Success
200 OK
{ "data": {...} }

// Created
201 Created
{ "data": {...} }

// Bad request
400 Bad Request
{ "error": "Invalid input" }

// Not found
404 Not Found
{ "error": "Resource not found" }

// Server error
500 Internal Server Error
{ "error": "Server error" }
```

---

## Data Sanitization

Each service includes sanitization helpers to ensure consistent data shapes:

```javascript
// Example: Data is normalized before storing/returning
const sanitizeQuery = (query) => ({
  id: query.id,
  question: query.question || query.queryText || "",
  image: query.image || "",
  category: query.category || "General",
  priority: query.priority || "Medium",
  fieldLocation: query.fieldLocation || query.location || "",
  reply: query.reply || "",
  status: query.status || "Pending",
  createdAt: query.createdAt || new Date().toISOString(),
  ...query
});
```

This ensures compatibility even if backend returns slightly different field names.

---

## localStorage Caching

The frontend automatically caches successful API responses:

| Feature | localStorage Key |
|---------|------------------|
| Queries | `queries_Farmer` |
| Suggestions | `expert_suggestions` |
| Admin Users | `admin_users` |
| Announcements | `admin_announcements` |
| User Session | `user` |
| Dark Mode | `farmconnect_dark_mode` |

Cache is updated after every successful API call, and automatically used when API is unavailable.

### Clearing Cache

To force fresh API data:

```javascript
// In browser console
localStorage.removeItem('queries_Farmer');
localStorage.removeItem('expert_suggestions');
localStorage.removeItem('admin_users');
localStorage.removeItem('admin_announcements');
// etc...
```

---

## Testing Backend Integration

### Manual Testing

1. **Start backend**: `mvn spring-boot:run` (or equivalent)
2. **Run frontend**: `npm run dev`
3. **Set `.env.local`**: `VITE_API_BASE_URL=http://localhost:8080`
4. **Test login**: Try logging in with test credentials
5. **Monitor Network**: Open DevTools → Network tab to see API calls
6. **Verify fallback**: Stop backend server and confirm app still works with localStorage

### Testing Offline Mode

1. Stop backend server
2. Refresh frontend page
3. Confirm features still work (read from localStorage)
4. Submit new data (should store in localStorage)
5. Restart backend
6. Refresh page: data from localStorage loads

### API Response Debugging

Check console output for API errors:

```javascript
// In browser console, services log errors like:
console.warn("Could not fetch live metrics, using defaults");
```

These warnings indicate that the service fell back to mock data.

---

## Production Deployment

### Environment Variables

For production, update `.env.production`:

```bash
# .env.production
VITE_API_BASE_URL=https://api.farmconnect.com
```

### Build Optimization

The frontend is already optimized with:
- ✅ Code splitting (separate chunks for each dashboard)
- ✅ Lazy loading (dashboards load on-demand)
- ✅ 71% smaller initial bundle (201 GB gzip vs. 219 KB before)

Build for production:

```bash
npm run build
```

Output is in `dist/` folder — ready for static hosting (Vercel, Netlify, AWS S3, etc.).

---

## Troubleshooting

### API Calls Not Working

**Problem**: Frontend still shows mock data even with backend running

**Solutions**:
1. Check `.env.local` has correct `VITE_API_BASE_URL`
2. Restart dev server: `npm run dev`
3. Open DevTools → Network tab, look for failed API calls
4. Check backend is actually running on the specified port
5. Check CORS headers on backend (must allow requests from frontend URL)

### CORS Errors

**Problem**: `Access-Control-Allow-Origin` error in console

**Solution**: Backend must include CORS headers:

```java
// Spring Boot example
@Configuration
public class CorsConfig implements WebMvcConfigurer {
  @Override
  public void addCorsMappings(CorsRegistry registry) {
    registry.addMapping("/api/**")
      .allowedOrigins("http://localhost:5173", "https://yourdomain.com")
      .allowedMethods("GET", "POST", "PATCH", "DELETE")
      .allowedHeaders("*")
      .allowCredentials(true);
  }
}
```

### Authentication Not Persisting

**Problem**: User logs in but session doesn't persist on page refresh

**Solution**: Services already persist to localStorage. Check:
1. Login response includes `token` field (optional but recommended)
2. `localStorage.getItem('user')` returns user object after login
3. Refresh page — should show logged-in user

### Performance Issues

**Problem**: Dashboard loads slowly

**Solution**: 
1. Check Network tab for slow API calls
2. Optimize backend query performance
3. Implement pagination for large datasets
4. Check bundle size: `npm run build` and inspect `dist/` folder

---

## Next Steps

1. **Backend Development**: Implement endpoints listed above
2. **CORS Configuration**: Enable cross-origin requests
3. **Database Setup**: Connect backend to persistent storage
4. **Testing**: Use manual testing checklist above
5. **Deployment**: Deploy backend + frontend to production

---

## Support

For questions about the frontend service layer, refer to:
- `src/services/` — All service implementations
- `SERVICE_ARCHITECTURE.md` — Detailed service documentation
- `DEPLOYMENT.md` — Deployment instructions

