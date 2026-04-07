# Deployment Guide

This document covers production deployment of the FarmConnect frontend.

---

## Pre-Deployment Checklist

- [ ] Backend API server is deployed and running
- [ ] Environment variables set correctly (`.env.production`)
- [ ] Bundle optimized: `npm run build` succeeds
- [ ] No console errors/warnings in dev mode
- [ ] All services tested with real backend API
- [ ] CORS enabled on backend for production domain

---

## Build for Production

### Step 1: Create `.env.production`

```bash
# .env.production
VITE_API_BASE_URL=https://api.yourdomain.com
```

### Step 2: Build

```bash
npm run build
```

**Output:**
```
✓ 641 modules transformed
✓ built in 404ms

dist/
├── index.html (main page)
├── assets/
│   ├── index-xxx.css (main styles, 5.9 KB gzipped)
│   ├── index-xxx.js (core app logic, 64 KB gzipped)
│   ├── chunk-farmer-xxx.js (22 KB gzipped)
│   ├── chunk-expert-xxx.js (8 KB gzipped)
│   └── chunk-admin-xxx.js (131 KB gzipped)
```

**Key Files:**
- `dist/index.html` – Entry point (static file)
- `dist/assets/*.js` – JavaScript chunks (code-split)
- `dist/assets/*.css` – Stylesheets

---

## Deployment Options

### Option 1: Vercel (Recommended for Beginners)

Vercel offers free hosting with automatic deployments from Git.

#### Setup

1. **Sign up**: https://vercel.com/signup
2. **Connect GitHub**: Authorize Vercel to access your repo
3. **Import Project**: Select farmconnect-frontend repo

#### Configuration

Vercel automatically detects Vite. No additional config needed. However, you can customize with `vercel.json`:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "env": {
    "VITE_API_BASE_URL": "@vite_api_base_url"
  }
}
```

#### Environment Variables

In Vercel Dashboard → Settings → Environment Variables:

```
VITE_API_BASE_URL = https://api.yourdomain.com
```

#### Deploy

```bash
# Install Vercel CLI (optional)
npm i -g vercel

# Deploy
vercel
```

**Result**: Your app is live at `https://farmconnect.vercel.app` (or custom domain)

---

### Option 2: Netlify

Netlify offers similar features to Vercel with a generous free tier.

#### Setup

1. **Sign up**: https://app.netlify.com/signup
2. **Connect Git**: Link your GitHub repo
3. **Deploy**: Netlify auto-builds on every push

#### Configuration

Create `netlify.toml` in project root:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[dev]
  command = "npm run dev"
  port = 5173

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

#### Environment Variables

In Netlify → Site Settings → Build Environment:

```
VITE_API_BASE_URL=https://api.yourdomain.com
```

#### Deploy

```bash
# Install Netlify CLI (optional)
npm i -g netlify-cli

# Deploy
netlify deploy
```

---

### Option 3: AWS S3 + CloudFront

For higher control and scalability.

#### Prerequisites

- AWS account with S3 and CloudFront access
- AWS CLI installed: `pip install awscli`

#### Steps

1. **Create S3 Bucket**

```bash
aws s3 mb s3://farmconnect-frontend --region us-east-1
```

2. **Enable Static Website Hosting**

```bash
aws s3 website s3://farmconnect-frontend/ \
  --index-document index.html \
  --error-document index.html
```

3. **Upload Build**

```bash
npm run build
aws s3 sync dist/ s3://farmconnect-frontend/ \
  --delete \
  --cache-control "public, max-age=31536000" \
  --exclude "index.html"

# index.html should have no cache
aws s3 cp dist/index.html s3://farmconnect-frontend/index.html \
  --cache-control "public, max-age=0, must-revalidate" \
  --content-type "text/html"
```

4. **Setup CloudFront Distribution**

- Point to S3 bucket origin
- Add custom domain (if available)
- Enable HTTPS

**Result**: Fast CDN delivery globally

---

### Option 4: Docker + Any Server

For maximum control, use Docker.

#### Dockerfile

```dockerfile
# Build stage
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_API_BASE_URL=http://localhost:8080
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### nginx.conf

```nginx
server {
  listen 80;
  server_name _;

  location / {
    root /usr/share/nginx/html;
    try_files $uri $uri/ /index.html;
  }

  location ~* \.(js|css|woff|woff2|ttf|svg)$ {
    root /usr/share/nginx/html;
    expires 1y;
    add_header Cache-Control "public, immutable";
  }

  location /index.html {
    root /usr/share/nginx/html;
    expires 0;
    add_header Cache-Control "public, max-age=0, must-revalidate";
  }
}
```

#### Build & Deploy

```bash
# Build Docker image
docker build -t farmconnect-frontend \
  --build-arg VITE_API_BASE_URL=https://api.yourdomain.com .

# Run locally
docker run -p 80:80 farmconnect-frontend

# Push to Docker Hub
docker tag farmconnect-frontend:latest yourusername/farmconnect-frontend:latest
docker push yourusername/farmconnect-frontend:latest

# Deploy to any server (AWS, GCP, Heroku, etc.)
# ... (provider-specific steps)
```

---

### Option 5: GitHub Pages

Free hosting from GitHub (static site only, no backend API calls).

#### Setup

1. **Update package.json**

```json
{
  "name": "farmconnect-frontend",
  "homepage": "https://yourusername.github.io/farmconnect-frontend/",
  ...
}
```

2. **Create Deploy Workflow**

`.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - uses: actions/setup-node@v3
        with:
          node-version: '22'
      
      - run: npm ci
      - run: npm run build
      
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

3. **Enable GitHub Pages**

- Go to repo Settings → Pages
- Select "Deploy from a branch"
- Choose `gh-pages` branch

**Result**: Live at `https://yourusername.github.io/farmconnect-frontend/`

---

## Performance Optimization

### Cache Strategy

Set cache headers for production:

```
/index.html → Cache-Control: public, max-age=0, must-revalidate
/assets/*.js → Cache-Control: public, max-age=31536000, immutable
/assets/*.css → Cache-Control: public, max-age=31536000, immutable
```

This ensures:
- Main page always fetches latest (no stale UI)
- JavaScript/CSS cached for 1 year (if filename changes, new version fetches)

### Compress Assets

Most deployments auto-gzip. Verify:

```bash
# Check gzip size
gzip < dist/assets/index-xxx.js | wc -c
# Should be ~64 KB for main chunk
```

### Monitor Performance

Use these tools:

1. **Lighthouse**: https://web.dev/measure/
2. **Web Vitals**: Chrome DevTools → Lighthouse
3. **Bundle Analysis**: `npm run build` output shows sizes

### Common Optimizations Already Done

✅ Code-splitting (chunk-*.js files)  
✅ Lazy loading (routes load on demand)  
✅ CSS minification  
✅ JavaScript minification  
✅ Tree-shaking (unused code removed)  

---

## Post-Deployment Checklist

- [ ] **FCP (First Contentful Paint)**: < 2 seconds
- [ ] **LCP (Largest Contentful Paint)**: < 2.5 seconds
- [ ] **API calls work**: Check DevTools Network tab
- [ ] **localStorage works**: Open DevTools Storage tab
- [ ] **All routes navigate**: Test /farmer, /expert, /admin
- [ ] **Lazy chunks load**: Network tab shows chunk-*.js downloads
- [ ] **Mobile responsive**: Test on phone
- [ ] **Dark mode persists**: Toggle theme, refresh page
- [ ] **Error handling**: Stop backend API, verify fallback works

---

## Monitoring & Maintenance

### Set Up Error Tracking (Optional)

```bash
npm install @sentry/react @sentry/tracing
```

Initialize in `main.jsx`:

```javascript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "https://your-sentry-dsn@sentry.io/123456",
  environment: "production",
  tracesSampleRate: 1.0,
});
```

### Uptime Monitoring

Use external monitoring services:
- **UptimeRobot**: Free tier monitors site uptime
- **Pingdom**: Performance monitoring
- **Datadog**: Advanced monitoring and alerting

### Update Dependencies

Regularly check for security updates:

```bash
npm audit
npm audit fix
npm update
```

---

## Troubleshooting

### Slow Initial Load

1. Check bundle size: `npm run build`
2. Analyze with: https://bundle.js.org/ (upload dist/)
3. Look for large dependencies (recharts, bootstrap)
4. Consider: lazy load charts, trim bootstrap to needed utilities

### 404 Errors on Routes

**Problem**: Refresh on /farmer → 404

**Solution**: Configure server to redirect to index.html

**Vercel**: Automatic ✅  
**Netlify**: Add `netlify.toml` redirects ✅  
**AWS S3**: Enable static site redirect ✅  
**nginx**: Use `try_files $uri /index.html` ✅  

### API Calls Failing in Production

**Problem**: Works in dev, fails in production

**Solutions**:
1. Update `.env.production` with correct API URL
2. Check CORS headers on backend
3. Check firewall/VPN blocking requests
4. Use browser DevTools Network tab to inspect requests

### localStorage Data Loss

localStorage may be cleared if:
- User clears browser cache
- User in private/incognito mode
- Browser storage quota exceeded

No action needed — app falls back to API or defaults.

---

## Rollback Strategy

If deployment causes issues:

1. **Vercel**: Click "Rollback to Previous" in deployment history
2. **Netlify**: Click "Rollback deploy" in deploys
3. **AWS S3**: Keep old version in S3, switch CloudFront origin
4. **Docker**: Redeploy previous image tag

---

## Advanced: CI/CD Pipeline

Automate testing + deployment:

```yaml
# .github/workflows/ci-cd.yml
name: CI/CD

on: 
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '22'
      - run: npm ci
      - run: npm run build
      - run: npm run lint

  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '22'
      - run: npm ci
      - run: npm run build
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

---

## Production Checklist

**Before going live:**

- [ ] Backend API deployed and tested
- [ ] Environment variables configured
- [ ] CORS enabled on backend
- [ ] SSL/TLS certificate installed
- [ ] CDN configured (if using)
- [ ] Monitoring/alerting enabled
- [ ] Backup strategy in place
- [ ] Rollback plan documented
- [ ] Performance baseline established
- [ ] Security audit completed

**After going live:**

- [ ] Monitor error logs daily
- [ ] Check performance metrics
- [ ] Test user workflows
- [ ] Gather user feedback
- [ ] Plan first patch/update
- [ ] Document issues for next sprint

---

## Support

For deployment questions:
- **Vercel Docs**: https://vercel.com/docs
- **Netlify Docs**: https://docs.netlify.com
- **AWS S3**: https://aws.amazon.com/s3/
- **Docker**: https://docs.docker.com

