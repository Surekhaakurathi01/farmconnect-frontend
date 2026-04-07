# Environment Setup Guide

This guide covers all configuration and environment variables needed for FarmConnect frontend.

---

## Environment Variables Overview

### Development (.env.local)

Create `.env.local` in project root:

```bash
# .env.local
VITE_API_BASE_URL=http://localhost:8080
```

**Purpose**: Tells frontend where backend API is running

**When to use**: Local development

**Reload needed**: Yes (restart `npm run dev`)

### Production (.env.production)

Create `.env.production` in project root:

```bash
# .env.production
VITE_API_BASE_URL=https://api.yourdomain.com
```

**Purpose**: Points to production backend API

**Used by**: `npm run build` automatically

**Note**: Not used during development; only during production build

---

## Detailed Configuration

### VITE_API_BASE_URL

**What it is**: Base URL for backend API server

**Format**: 
```
http://localhost:8080           (Development)
https://api.yourdomain.com      (Production)
```

**Used by**: All services in `src/services/`

**How it works**:

```javascript
// In each service file:
const VITE_API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const apiClient = axios.create({
  baseURL: `${VITE_API_BASE_URL}/api/service-name`,
});
```

**Default**: `http://localhost:8080` if not set

**Important**: Without this, app uses mock localStorage data only

---

## Setup Checklist

### Step 1: Project Setup

```bash
# Clone repo
git clone https://github.com/yourusername/farmconnect-frontend.git
cd farmconnect-frontend

# Install dependencies
npm install

# Check installation
npm --version          # v10+
node --version         # v22+
```

### Step 2: Create Environment File

```bash
# Create .env.local
echo "VITE_API_BASE_URL=http://localhost:8080" > .env.local

# Verify
cat .env.local
```

### Step 3: Start Development Server

```bash
# Start frontend
npm run dev

# Output:
#   VITE v8.0.0 dev server running at:
#   http://localhost:5173/
#   Press q to quit
```

### Step 4: Test with Backend

Start backend server (e.g., Spring Boot):

```bash
cd backend
mvn spring-boot:run

# Backend should run on http://localhost:8080
```

### Step 5: Verify Integration

1. Open http://localhost:5173 in browser
2. Open DevTools → Network tab
3. Try login
4. Check if `POST /api/auth/login` shows in Network
5. Should see 200 OK if backend is running
6. If API fails, app falls back to demo users

---

## Configuration by Scenario

### Scenario 1: Local Development

**Goal**: Develop frontend with local backend

**.env.local**:
```bash
VITE_API_BASE_URL=http://localhost:8080
```

**Start commands** (in separate terminals):
```bash
# Terminal 1: Backend
cd backend && mvn spring-boot:run

# Terminal 2: Frontend
cd farmconnect-frontend && npm run dev
```

**Result**: 
- Frontend at http://localhost:5173
- Backend at http://localhost:8080
- Both connected and synced

---

### Scenario 2: Frontend Only (No Backend Yet)

**Goal**: Work on frontend UI without backend

**.env.local** (or omit, use default):
```bash
VITE_API_BASE_URL=http://localhost:8080
```

**Start**:
```bash
npm run dev
```

**Result**:
- Frontend at http://localhost:5173
- Backend unavailable (API calls fail)
- App automatically falls back to localStorage
- Demo users available for testing
- All features work with mock data

---

### Scenario 3: Remote Backend

**Goal**: Connect to backend running on different server

**.env.local**:
```bash
VITE_API_BASE_URL=https://staging-api.yourdomain.com
```

**Start**:
```bash
npm run dev
```

**Important**: 
- Backend must have CORS enabled for `http://localhost:5173`
- Backend must accept requests from development machine
- Check firewall/VPN blocking

---

### Scenario 4: Production Deployment

**Goal**: Deploy frontend pointing to production backend

**.env.production**:
```bash
VITE_API_BASE_URL=https://api.yourdomain.com
```

**Build**:
```bash
npm run build
```

**Environment variables in hosting platform**:
- **Vercel Dashboard**: Settings → Environment Variables
- **Netlify Dashboard**: Site Settings → Build Environment
- **Docker**: `ARG VITE_API_BASE_URL` in Dockerfile

---

## Environment Variable Sources

Frontend reads environment variables from multiple sources:

### Priority Order

1. **`.env.{mode}.local`** (Highest priority)
   ```
   .env.production.local
   .env.development.local
   ```

2. **`.env.{mode}`** (Mode-specific)
   ```
   .env.production
   .env.development
   ```

3. **`.env.local`** (All modes)
   ```
   .env.local
   ```

4. **`.env`** (Lowest priority, usually for defaults)
   ```
   .env
   ```

5. **Hard-coded default** (Last resort)
   ```javascript
   const VITE_API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
   ```

### How to Use

**Example 1: Different dev & production**

```
.env.local → VITE_API_BASE_URL=http://localhost:8080
.env.production → VITE_API_BASE_URL=https://api.yourdomain.com
```

When you run:
- `npm run dev` → Uses .env.local (localhost)
- `npm run build` → Uses .env.production (yourdomain.com)

**Example 2: Temporary override**

```bash
# Override for a single run
VITE_API_BASE_URL=http://192.168.1.100:8080 npm run dev
```

---

## Vite Environment Variables

**How to use in code**:

```javascript
// Access during development
console.log(import.meta.env.VITE_API_BASE_URL);

// Accessed at build time
const apiUrl = import.meta.env.VITE_API_BASE_URL;

// This is safe (no secrets exposed)
// Vite only exposes vars starting with VITE_
```

**Variables starting with `VITE_` are public** (included in built bundle).

**Never put secrets here**! Use backend environment variables instead.

---

## Project Structure

```
farmconnect-frontend/
├── .env                    # Default vars (version control ✓)
├── .env.local              # Dev overrides (version control ✗)
├── .env.production         # Prod vars (version control ✓)
├── .env.production.local   # Prod overrides (version control ✗)
│
├── src/
│   ├── services/
│   │   └── *.js           # Services read VITE_API_BASE_URL
│   ├── pages/
│   └── components/
│
├── package.json
├── vite.config.js         # Build config
├── DEPLOYMENT.md
├── BACKEND_INTEGRATION.md
└── SERVICE_ARCHITECTURE.md
```

---

## Troubleshooting

### API Calls Not Working

**Symptom**: DevTools shows failed API calls; localStorage shows mock data

**Checklist**:
1. ✓ `.env.local` has correct `VITE_API_BASE_URL`
2. ✓ Dev server restarted after creating `.env.local`
3. ✓ Backend running on the specified URL
4. ✓ Backend CORS enabled for `http://localhost:5173`
5. ✓ No firewall/VPN blocking `localhost:8080`

**Solution**:

```bash
# 1. Verify .env.local exists
ls -la .env.local

# 2. Check content
cat .env.local

# 3. Restart dev server
npm run dev

# 4. Check DevTools → Network tab for API calls
```

### Wrong API URL Being Used

**Symptom**: Frontend connects to wrong backend

**Cause**: Environment variable not set or dev server not restarted

**Solution**:

```bash
# Set correct URL
echo "VITE_API_BASE_URL=http://correct-backend-url:8080" > .env.local

# Stop current dev server (Ctrl+C)

# Start dev server again
npm run dev

# Verify URL was picked up:
# - Check DevTools Network tab
# - Look at API request URLs
```

### localhost:8080 Refusing Connection

**Symptom**: "Connection refused" errors

**Cause**: Backend not running

**Solution**:

```bash
# Start backend
cd backend && mvn spring-boot:run

# Or check if backend is running:
curl http://localhost:8080/api/health
```

### CORS Error in Browser

**Symptom**: `Access-Control-Allow-Origin` error

**Cause**: Backend not configured for frontend origin

**Solution** (Backend side):

```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {
  @Override
  public void addCorsMappings(CorsRegistry registry) {
    registry.addMapping("/api/**")
      .allowedOrigins(
        "http://localhost:5173",          // Local dev
        "https://yourdomain.com"          // Production
      )
      .allowedMethods("GET", "POST", "PATCH", "DELETE")
      .allowCredentials(true);
  }
}
```

---

## Advanced: Docker Environment

If using Docker, pass environment variable during run:

```bash
# Build with environment variable
docker build -t farmconnect \
  --build-arg VITE_API_BASE_URL=http://backend:8080 .

# Or set at runtime
docker run \
  -e VITE_API_BASE_URL=http://backend:8080 \
  -p 5173:5173 \
  farmconnect

# docker-compose.yml
services:
  frontend:
    build: .
    environment:
      VITE_API_BASE_URL: http://backend:8080
    ports:
      - "5173:5173"
  
  backend:
    image: farmconnect-backend:latest
    ports:
      - "8080:8080"
```

---

## CI/CD Environment Setup

### GitHub Actions Example

```yaml
name: Build

on: [push]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - uses: actions/setup-node@v3
        with:
          node-version: '22'
      
      - run: npm ci
      
      # Build for production
      - run: npm run build
        env:
          VITE_API_BASE_URL: https://api.yourdomain.com
      
      # Deploy to Vercel
      - uses: vercel/vercel-action@master
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
```

### Vercel Environment Config

Dashboard → Settings → Environment Variables:

```
Name: VITE_API_BASE_URL
Value: https://api.yourdomain.com

Production:  ✓
Preview:     ✓
Development: ✗
```

---

## Security Notes

### What NOT to Store

❌ API keys (use backend proxy instead)  
❌ Database credentials  
❌ JWT secrets  
❌ Private encryption keys  
❌ OAuth client secrets  

### What IS Safe

✓ Public API base URL  
✓ Feature flags  
✓ Analytics IDs  
✓ Public backend endpoints  

### Best Practice

For sensitive data:
1. Store in backend environment
2. Backend includes in response (if needed)
3. Frontend receives safely from backend
4. Never expose in frontend code or `.env`

---

## Quick Reference

| Need | Add to `.env.local` |
|------|-------------------|
| Connect to local backend | `VITE_API_BASE_URL=http://localhost:8080` |
| Connect to staging backend | `VITE_API_BASE_URL=https://staging-api.yoursite.com` |
| Frontend-only (no backend) | Don't set; uses default (localhost:8080 with fallback) |
| Development offline | Omit setting; uses localStorage automatically |

| Command | What Happens |
|---------|-------------|
| `npm run dev` | Uses .env.local (dev) |
| `npm run build` | Uses .env.production (production) |
| `npm run preview` | Uses production build |
| `npm run lint` | Checks code (no env needed) |

---

## Next Steps

1. **Create `.env.local`**: `echo "VITE_API_BASE_URL=http://localhost:8080" > .env.local`
2. **Start backend**: Run your backend server
3. **Start frontend**: `npm run dev`
4. **Test integration**: Open http://localhost:5173 and try login
5. **Monitor Network tab**: Verify API calls are working

---

## Support

For issues:
- Check `.env.local` exists and is correct
- Restart dev server after changing `.env`
- Check backend is running on the specified port
- Monitor DevTools Network tab for failed requests
- Review BACKEND_INTEGRATION.md for API details

