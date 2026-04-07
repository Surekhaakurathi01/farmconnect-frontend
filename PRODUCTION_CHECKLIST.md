# Production Checklist

Complete this checklist before deploying FarmConnect frontend to production.

---

## Pre-Deployment (1-2 weeks before)

### Code Quality

- [ ] All lint warnings resolved: `npm run lint`
- [ ] No console.error or console.warn in production code
- [ ] All TODO comments either completed or documented
- [ ] Accessibility check:
  - [ ] ARIA labels on interactive elements
  - [ ] Keyboard navigation works (Tab, Enter, Escape)
  - [ ] Color contrast ratio ≥ 4.5:1 for text
  - [ ] Screen reader tested (NVDA or JAWS)
- [ ] Security audit:
  - [ ] No hardcoded API keys or secrets
  - [ ] No XSS vulnerabilities (sanitized user input)
  - [ ] CORS properly configured on backend
  - [ ] HTTPS enforced
  - [ ] Content Security Policy headers set

### Dependencies

- [ ] `npm audit` shows no critical vulnerabilities
- [ ] All dependencies updated to latest patch versions
- [ ] Lock file (`package-lock.json`) committed
- [ ] Test all major dependencies work:

```bash
npm list react react-router-dom axios bootstrap react-icons recharts
```

- [ ] Node version compatible:
  - [ ] Local: `node --version` (v22+)
  - [ ] CI/CD: Node version specified in GitHub Actions/Vercel
  - [ ] Docker: Base image has compatible Node

### Testing

- [ ] Manual testing on all major features:
  - [ ] Login/Register flow
  - [ ] Role-based dashboards (Farmer, Expert, Admin)
  - [ ] Data queries and responses
  - [ ] Error states
  - [ ] Offline mode (close backend, verify fallback)
- [ ] Browser compatibility tested:
  - [ ] Chrome latest
  - [ ] Firefox latest
  - [ ] Safari latest
  - [ ] Edge latest
  - [ ] Mobile (iPhone, Android)
- [ ] Network throttling tested:
  - [ ] 3G throttled (DevTools)
  - [ ] Verify loading states show correctly
  - [ ] Verify timeout handling works
- [ ] Dark mode tested (if applicable)
- [ ] Responsive design checked:
  - [ ] Mobile (375px width)
  - [ ] Tablet (768px width)
  - [ ] Desktop (1920px width)

### Performance

- [ ] Build output reviewed: `npm run build`
  - [ ] Main chunk < 200KB (current: ~201KB)
  - [ ] No chunk > 500KB
  - [ ] Total gzip size < 600KB (current: ~150KB)
- [ ] Lighthouse score checked:

```bash
npm run build
npm run preview
# Then use Chrome DevTools Lighthouse tab
```

Target scores:
- [ ] Performance: ≥ 90
- [ ] Accessibility: ≥ 95
- [ ] Best Practices: ≥ 90
- [ ] SEO: ≥ 90

- [ ] Web Vitals measured:
  - [ ] LCP (Largest Contentful Paint) < 2.5s
  - [ ] FID (First Input Delay) < 100ms
  - [ ] CLS (Cumulative Layout Shift) < 0.1
  - [ ] FCP (First Contentful Paint) < 1.8s

- [ ] Time to Interactive (TTI) < 3.5s on 3G

### Documentation

- [ ] README.md up-to-date
- [ ] BACKEND_INTEGRATION.md complete (all endpoints documented)
- [ ] SERVICE_ARCHITECTURE.md reviewed
- [ ] DEPLOYMENT.md matches chosen platform
- [ ] ENVIRONMENT_SETUP.md tested with new team member
- [ ] Production credentials documented (in secure location, NOT in repo):
  - [ ] Backend API URL
  - [ ] Admin user credentials (temporary for testing)
  - [ ] API key (if applicable)

### Backend Coordination

- [ ] Backend API endpoints fully implemented
- [ ] Backend CORS configured for production frontend URL:

```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {
  @Override
  public void addCorsMappings(CorsRegistry registry) {
    registry.addMapping("/api/**")
      .allowedOrigins("https://yourdomain.com")
      .allowedMethods("GET", "POST", "PATCH", "DELETE")
      .allowCredentials(true);
  }
}
```

- [ ] Backend rate limiting configured
- [ ] Backend request validation enabled
- [ ] Backend error responses properly formatted
- [ ] Backend logging configured (no sensitive data)
- [ ] Load testing done:
  - [ ] Backend handles 100+ concurrent users
  - [ ] Database connection pool sized correctly
  - [ ] Cache strategy configured

---

## 48 Hours Before Deployment

### Environment Configuration

- [ ] Production environment variables set on hosting platform:
  - [ ] VITE_API_BASE_URL: https://api.yourdomain.com
  - [ ] Any other VITE_* variables needed

**Platform-specific:**

**Vercel:**
- [ ] Project Settings → Environment Variables → VITE_API_BASE_URL set
- [ ] Production deployment triggered (from main branch)

**Netlify:**
- [ ] Site Settings → Build & Deploy → Environment → VITE_API_BASE_URL set
- [ ] netlify.toml configured with redirects

**AWS S3:**
- [ ] S3 bucket created: `yourdomain.com-static`
- [ ] CloudFront distribution created
- [ ] SSL certificate provisioned in ACM

**Docker:**
- [ ] Dockerfile tested locally
- [ ] `docker build . -t farmconnect:prod` successful
- [ ] Environment variables passed correctly

**GitHub Pages:**
- [ ] Repository public or team has access
- [ ] GitHub Actions workflow configured
- [ ] Deployment branch set to `gh-pages`

### Monitoring Setup

- [ ] Error tracking configured:
  - [ ] Sentry account created
  - [ ] Sentry DSN in code: [BACKEND_INTEGRATION.md](DEPLOYMENT.md#error-tracking)
  - [ ] Slack notifications enabled

- [ ] Analytics configured:
  - [ ] Google Analytics ID added (if using)
  - [ ] User consent managed (GDPR/CCPA)

- [ ] Uptime monitoring set:
  - [ ] StatusPage.io or similar
  - [ ] Pinging from 2+ geographic locations
  - [ ] Alert on failure
  - [ ] Slack/Email notifications

- [ ] Performance monitoring:
  - [ ] Web Vitals tracking enabled
  - [ ] Error rate alerts configured
  - [ ] Slow page alerts configured

### Backup & Rollback

- [ ] Previous version of live site backed up
- [ ] Rollback procedure documented:
  - [ ] How to revert code (git revert vs. rollback in platform)
  - [ ] How to downgrade backend API (if breaking changes)
  - [ ] CDN cache invalidation steps
- [ ] Estimated rollback time: < 5 minutes

### Team Readiness

- [ ] Support team trained:
  - [ ] Common errors and solutions documented
  - [ ] Escalation path defined
  - [ ] On-call rotation established
- [ ] Developer access verified:
  - [ ] GitHub repo access
  - [ ] Hosting platform access
  - [ ] Error tracking access
  - [ ] Analytics access
- [ ] Customer communication drafted:
  - [ ] Release notes prepared
  - [ ] New feature announcements ready
  - [ ] Status page message if downtime expected

---

## 24 Hours Before Deployment

### Final Testing

- [ ] All git branches merged to main
- [ ] All PR approvals completed
- [ ] No merge conflicts
- [ ] Commit message format verified (follows convention)
- [ ] Protected branches rules enforced:
  - [ ] Main requires PR review
  - [ ] Status checks all green
  - [ ] Up-to-date with base before merge

### Build Validation

- [ ] `npm run build` succeeds locally
- [ ] `npm run preview` starts without errors
- [ ] CI/CD pipeline passes:
  - [ ] Tests pass
  - [ ] Linting passes
  - [ ] Build succeeds
  - [ ] Security scan passes (if applicable)
- [ ] Staging deployment tested:

```bash
# For production build
npm run build
npm run preview

# Test all main flows:
# 1. Login
# 2. Dashboard access
# 3. Data loading
# 4. Error handling
```

- [ ] Database migration (if any)
  - [ ] Tested in staging
  - [ ] Rollback plan documented
  - [ ] Data backup taken

### Communication

- [ ] Stakeholders notified of deployment time
- [ ] Expected downtime communicated (if applicable)
- [ ] Support team briefed
- [ ] Customer success team aware of new features

---

## Deployment Day

### Pre-Deployment (30 minutes before)

- [ ] Team available (developers + support)
- [ ] Rollback plan reviewed
- [ ] Monitoring dashboards open:
  - [ ] Error tracking
  - [ ] Performance monitoring
  - [ ] Server logs
  - [ ] Analytics
- [ ] Team communication channel active (Slack, Teams, etc.)
- [ ] Backup of current production state taken
- [ ] Load expected during deployment: check with ops team

### During Deployment

- [ ] Deploy to production using platform's mechanism:

**Vercel:**
```bash
# Automatic on push to main
# Or manual from dashboard
```

**Netlify:**
```bash
# Automatic via GitHub webhook
# Or trigger deploy button on dashboard
```

**AWS S3 + CloudFront:**
```bash
# Build and deploy
npm run build
aws s3 sync dist/ s3://yourdomain.com-static/
aws cloudfront create-invalidation --distribution-id XXXXX --paths "/*"
```

**Docker:**
```bash
docker build -t farmconnect:prod .
docker tag farmconnect:prod registry.example.com/farmconnect:latest
docker push registry.example.com/farmconnect:latest
# Update running container/ECS service/K8s deployment
```

**GitHub Pages:**
```bash
npm run build
git add dist/
git commit -m "Deploy to production"
git push origin gh-pages
```

- [ ] Deployment status monitored (logs watched for errors)
- [ ] Wait for deployment to complete (5-10 minutes typically)
- [ ] Verify DNS points to new version (if using new domain)

### Post-Deployment (Immediate - First 15 minutes)

- [ ] Error tracking dashboard checked
  - [ ] No spike in error rate
  - [ ] No critical errors
- [ ] Performance metrics checked:
  - [ ] Page load time normal
  - [ ] No 5xx server errors
  - [ ] No 4xx errors (except expected 404s)
- [ ] Manual smoke test:
  - [ ] [ ] Visit frontend URL: https://yourdomain.com
  - [ ] [ ] Check page loads
  - [ ] [ ] Check favicon loads
  - [ ] [ ] Check CSS/fonts loaded correctly
  - [ ] [ ] Try login with test account
  - [ ] [ ] Check data loads in dashboard
  - [ ] [ ] Try one complete user flow (query, comment, etc.)
  - [ ] [ ] Verify API calls go to production backend
  - [ ] [ ] Check localStorage working (app state persists)
- [ ] Device testing (if possible):
  - [ ] [ ] Desktop Chrome
  - [ ] [ ] Mobile Safari (iPhone)
  - [ ] [ ] Mobile Chrome (Android)

### Post-Deployment (First hour)

- [ ] Monitor error rates:
  - [ ] Alert if > 1% of requests fail
  - [ ] Alert if response time > 5s
- [ ] Monitor traffic:
  - [ ] Expected spike in analytics
  - [ ] Normal user patterns
- [ ] Check user feedback:
  - [ ] No reports of major issues
  - [ ] Feature working as expected
- [ ] Performance metrics stable:
  - [ ] LCP < 2.5s
  - [ ] FCP < 1.8s
  - [ ] CLS < 0.1
- [ ] Team notified: "Deployment successful"

### Post-Deployment (Next 24 hours)

- [ ] Monitor for issues:
  - [ ] Error rate normal
  - [ ] User engagement normal
  - [ ] No spike in support tickets
- [ ] Document any issues found
- [ ] Plan follow-up fixes (if needed)
- [ ] Update internal documentation:
  - [ ] Version deployed
  - [ ] Date deployed
  - [ ] What was deployed
  - [ ] Any known issues
- [ ] Celebrate! 🎉

---

## Rollback Procedure

If critical issues found:

### Rollback Steps (Takes ~5 minutes)

**Vercel:**
```bash
# Go to Deployments section
# Click "..." on previous stable deployment
# Select "Redeploy"
```

**Netlify:**
```bash
# Go to Deploys
# Click on previous stable deployment
# Click "Publish deploy"
```

**AWS S3 + CloudFront:**
```bash
# Restore from backup
aws s3 sync s3://yourdomain.com-backup/ s3://yourdomain.com-static/
# Invalidate cache
aws cloudfront create-invalidation --distribution-id XXXXX --paths "/*"
```

**Docker:**
```bash
# Switch to previous Docker image
docker pull registry.example.com/farmconnect:previous
# Update service to point to previous image
```

**GitHub Pages:**
```bash
# Checkout previous commit
git checkout <previous-commit>
# Rebuild and redeploy
npm run build
git add dist/
git commit -m "Rollback deployment"
git push origin gh-pages
```

### After Rollback

- [ ] Notify team: "Rollback completed"
- [ ] Notify users: "Issue detected, reverting to stable version"
- [ ] Document root cause
- [ ] Create bug report for the issue
- [ ] Plan fix for next deployment
- [ ] Schedule post-mortem meeting (if critical)

---

## Post-Deployment Success Criteria

All of the following must be true after 24 hours:

- [ ] **Zero critical errors** reported
- [ ] **Error rate < 0.5%** (baseline + 0.1%)
- [ ] **Page load < 2.5s** (LCP metric)
- [ ] **User engagement normal** (analytics match trend)
- [ ] **No support escalations** about new features breaking
- [ ] **API response time < 500ms** average
- [ ] **Mobile performance acceptable** (Lighthouse ≥ 80)
- [ ] **All team features working** (feature flags all on)

---

## Quick Reference

| Aspect | Status |
|--------|--------|
| Code quality | ✅ npm run lint passes |
| Tests | ✅ npm run build succeeds |
| Performance | ✅ Lighthouse ≥ 90 |
| Backend API | ✅ All endpoints implemented |
| Environment | ✅ VITE_API_BASE_URL set |
| Monitoring | ✅ Error tracking + analytics configured |
| Rollback | ✅ Plan documented |
| Team | ✅ Support trained, on-call ready |

| Timeline | Milestone |
|----------|-----------|
| 2 weeks before | Code & dependency review complete |
| 48 hours before | Environment variables configured |
| 24 hours before | Final testing passed |
| Day-of | Deployment executed |
| +15 min | Smoke tests passed |
| +1 hour | Error monitoring normal |
| +24 hours | All success criteria met |

---

## Contacts

| Role | Name | Email | Phone |
|------|------|-------|-------|
| Dev Lead | [Name] | [Email] | [Phone] |
| DevOps | [Name] | [Email] | [Phone] |
| Product | [Name] | [Email] | [Phone] |
| Support | [Name] | [Email] | [Phone] |

**Escalation:** [Name/Process]

---

## Resources

- [DEPLOYMENT.md](DEPLOYMENT.md) — Detailed platform-specific setup
- [BACKEND_INTEGRATION.md](BACKEND_INTEGRATION.md) — API specifications
- [SERVICE_ARCHITECTURE.md](SERVICE_ARCHITECTURE.md) — Frontend architecture
- [ENVIRONMENT_SETUP.md](ENVIRONMENT_SETUP.md) — Environment variables
- Sentry Dashboard: https://sentry.io/organizations/[org]/issues/
- Analytics: https://analytics.google.com/
- Status Page: https://status.yourdomain.com
- Team Chat: [Slack channel name]

---

## Notes

Document any issues found or lessons learned:

```
Date: [YYYY-MM-DD]
Issue: [Description]
Resolution: [How it was fixed]
Prevention: [How to prevent in future]
```

---

**Last Updated:** [Date]  
**Deployment Version:** [Version/Commit]  
**Deployed By:** [Name]  
**Status:** ✅ Live in production

