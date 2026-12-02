# GEOMINE Frontend - Vercel PWA Deployment Guide

## Overview
This document describes how to deploy the GEOMINE frontend as a Progressive Web App (PWA) on Vercel, while keeping the existing Render deployment for the main website and backend.

## Architecture Overview
```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Vercel PWA    │────▶│   Render Backend │◀───│  Render Website │
│  (PWA Frontend) │ API  │   (API Server)   │     │  (Main Site)    │
└─────────────────┘     └──────────────────┘     └─────────────────┘
        │                        │                        │
        ▼                        ▼                        ▼
   PWA Features              PostgreSQL DB           Marketing Site
   - Offline Support
   - Install Prompt
   - Push Notifications
   - Background Sync
```

## Prerequisites
- GitHub repository connected to Vercel
- Vercel account
- Render backend already deployed and accessible
- Node.js 22+ and npm 10+ locally

## Step 1: Prepare Repository

### 1.1 Ensure PWA Files Are Committed
```bash
# Verify these files exist:
git status
# Should show:
# - public/manifest.json
# - public/icons/icon-*.png (8 sizes)
# - vercel.json
# - next.config.js (with PWA config)
# - .env.example
```

### 1.2 Generate PWA Icons (if not done)
Open `public/icons/generate-icons.html` in a browser, click "Generate All Icons", and save each canvas as PNG to `public/icons/`.

## Step 2: Configure Vercel Project

### 2.1 Create New Vercel Project
1. Go to https://vercel.com/dashboard
2. Click "Add New..." → "Project"
3. Import your GitHub repository
3. Select the `geomine-frontend` folder as root directory
4. Vercel should auto-detect Next.js framework

### 2.2 Configure Build Settings
- **Framework Preset**: Next.js (auto-detected)
- **Build Command**: `npm run build` (default)
- **Output Directory**: `.next` (default)
- **Install Command**: `npm install` (default)
- **Development Command**: `npm run dev` (default)

### 2.3 Configure Environment Variables
In Vercel Dashboard → Settings → Environment Variables, add:

| Name | Value | Environment |
|------|-------|-------------|
| `NEXT_PUBLIC_API_URL` | `https://your-backend-name.onrender.com` | Production, Preview, Development |
| `NEXT_PUBLIC_PWA_ENABLED` | `true` | Production, Preview |
| `NEXT_PUBLIC_DEBUG` | `false` | Production, Preview |

**Important**: Replace `your-backend-name.onrender.com` with your actual Render backend URL.

## Step 3: Configure Backend CORS for Vercel

Update your Render backend to allow requests from Vercel domain:

```python
# In your FastAPI/Express backend CORS config
ALLOWED_ORIGINS = [
    "https://your-app.vercel.app",           # Vercel production
    "https://your-app-git-branch.vercel.app", # Vercel preview deployments
    "http://localhost:3000",                  # Local development
]
```

## Step 4: Deploy

### 4.1 Initial Deployment
1. Push changes to GitHub:
```bash
git add -A
git commit -m "PWA: Add Vercel PWA configuration"
git push origin ui-upgrades
```

2. Vercel will auto-deploy on push to the connected branch

3. Monitor build logs in Vercel dashboard

### 4.2 Verify PWA Features
After deployment:
1. Visit `https://your-app.vercel.app`
2. Open DevTools → Application → Manifest
4. Verify manifest loads correctly
5. Check Service Worker registration in Application → Service Workers
6. Test "Add to Home Screen" prompt

## Step 5: Configure Custom Domain (Optional)

### 5.1 Add Custom Domain in Vercel
1. Vercel Dashboard → Project → Settings → Domains
2. Add your domain (e.g., `pwa.yourdomain.com`)
3. Configure DNS records as instructed

### 5.2 Update Backend CORS
Add the custom domain to backend CORS allowed origins.

## Step 6: PWA Verification Checklist

- [ ] Manifest loads at `https://your-app.vercel.app/manifest.json`
- [ ] Service Worker registers at `https://your-app.vercel.app/sw.js`
- [ ] Icons load at `https://your-app.vercel.app/icons/icon-192x192.png`
- [ ] "Add to Home Screen" prompt appears on mobile
- [ ] Offline page works (disconnect network, refresh)
- [ ] App installs correctly on iOS Safari and Android Chrome
- [ ] API calls to Render backend work from Vercel domain
- [ ] Authentication flows work (login, token refresh)

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API base URL (Render) |
| `NEXT_PUBLIC_PWA_ENABLED` | No | Enable PWA features (default: true) |
| `NEXT_PUBLIC_DEBUG` | No | Enable debug logging (default: false) |
| `NEXT_PUBLIC_GA_ID` | No | Google Analytics ID |
| `NEXT_PUBLIC_SENTRY_DSN` | No | Sentry DSN for error tracking |

## PWA Features Enabled

| Feature | Implementation |
|---------|----------------|
| **Offline Support** | Workbox precaching + runtime caching |
| **Install Prompt** | Web App Manifest + beforeinstallprompt |
| **Background Sync** | Workbox background sync for readings |
| **Push Notifications** | Ready for implementation (needs backend) |
| **App Shortcuts** | Manifest shortcuts for Log Reading, Dashboard, Generators |
| **Cache Strategy** | NetworkFirst for API, CacheFirst for static assets |

## Cache Strategy Details

| Resource Type | Strategy | Cache Duration |
|---------------|----------|----------------|
| API (Render/Supabase) | NetworkFirst | 24 hours |
| Images | CacheFirst | 30 days |
| Static Assets (JS/CSS/Fonts) | CacheFirst | 30 days |
| Manifest | CacheFirst | 1 year |
| Service Worker | No Cache | Always fresh |

## Monitoring & Debugging

### Vercel Analytics
Enable in Vercel Dashboard → Analytics for:
- Core Web Vitals
- PWA install rate
- Offline usage

### Service Worker Debugging
```javascript
// In browser console
navigator.serviceWorker.ready.then(reg => {
  console.log('SW active:', reg.active);
});
```

### Cache Inspection
```javascript
// List cached resources
caches.keys().then(names => {
  names.forEach(name => {
    caches.open(name).then(cache => {
      cache.keys().then(requests => console.log(name, requests));
    });
  });
});
```

## Troubleshooting

### Issue: Service Worker Not Registering
- Check `sw.js` loads at `/sw.js`
- Verify `Service-Worker-Allowed: /` header
- Check console for registration errors

### Issue: Manifest Not Loading
- Verify `manifest.json` accessible at `/manifest.json`
- Check `Content-Type: application/manifest+json` header
- Validate JSON syntax

### Issue: API Calls Fail from Vercel
- Check backend CORS includes Vercel domain
- Verify `NEXT_PUBLIC_API_URL` is correct
- Check Render backend logs for CORS errors

### Issue: Icons Not Showing
- Verify all icon sizes exist in `/icons/`
- Check `manifest.json` icon paths
- Ensure icons are valid PNG files

## Rollback Procedure
If issues occur:
1. Revert to previous Vercel deployment (Vercel Dashboard → Deployments → Promote to Production)
2. Or push previous commit: `git revert HEAD && git push`

## Support
- Vercel Docs: https://vercel.com/docs
- Next.js PWA: https://github.com/shadowwalker/next-pwa
- Workbox: https://developers.google.com/web/tools/workbox