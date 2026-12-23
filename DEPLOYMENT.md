# Deployment Guide — Expense Tracker (XseTrack)

This guide explains how to deploy the **Backend** and **Frontend** as **two independent Docker services**, using free managed services for **MongoDB Atlas** and **Upstash Redis**.

---

## Architecture Overview

```text
  User Browser (HTTPS)
        │
        ├──► Frontend Container (Nginx unprivileged, port 8080)
        │      Serves static React/Vite build (with baked-in VITE_API_BASE_URL)
        │
        └──► Backend Container (Node.js 24 / Express 5, port 4000)
               ├── MongoDB Atlas (Replica Set — required for transactions)
               ├── Upstash Redis (TLS `rediss://` cache, optional fallback)
               ├── Cloudinary (Image storage over HTTPS)
               └── Gmail OAuth2 / Email Provider (OTP & Support emails)
```

---

## 1. Free Hosting & Domain Options

### Backend & Frontend Hosting (No Credit Card Required)
| Provider | Docker Support | Free Tier Catch | Outbound SMTP (465/587) |
| :--- | :--- | :--- | :--- |
| **Render** | Native `Dockerfile`, multiple free Web Services allowed | Spins down after 15 min idle (~30–60s cold start) | **Blocked on Free Tier** |
| **Koyeb** | Native `Dockerfile` / Registry | 1 free instance per org, sleeps after idle | Restricted/varies |

> **Email:** Render's free tier blocks SMTP ports, so the backend sends mail through the Gmail API over HTTPS. Enable **Gmail API** in your Google Cloud project, and set the OAuth consent screen to **In production** (in **Testing**, refresh tokens expire after 7 days).

### Custom Domain Options
- **Start free:** Use the HTTPS URLs from your host. The frontend forwards `/api` to the backend, so cookies are first-party.
- **Free custom domains later:**
  - **Students:** GitHub Student Developer Pack includes 1 year free domain registrations (e.g., Namecheap `.me`).
  - **Community free subdomains:** **DigitalPlat** (`.us.kg`, `.dpdns.org`, `.qzz.io`) or **eu.org** connected to **Cloudflare** DNS (free HTTPS/SSL).

---

## 2. Pre-Deployment Preparation (One-Time)

1. Sync `Backend/package-lock.json` (required because `dotenv` moved to `dependencies`):
   ```powershell
   cd Backend
   npm install
   cd ..
   ```
2. Commit and push your updated files (including `Backend/package-lock.json`, both `Dockerfile`s, `Frontend/nginx.conf`, and `.env.example` files — **never** commit `.env`).
3. Verify your external services:
   - **MongoDB Atlas:** Confirm your cluster is running and **Network Access** allows connections from cloud hosts (`0.0.0.0/0` for dynamic PaaS IPs). Copy your `mongodb+srv://...` connection string (include your database name before `?`).
   - **Upstash Redis:** Create a free Redis database on [upstash.com](https://upstash.com) and copy the **`rediss://...`** connection URL (note the double `s` for TLS).
   - **Cloudinary:** Copy `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
   - **Google OAuth2:** Copy `GOOGLE_USER`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`.

---

## 3. Deploy the Backend Service

Use these exact settings on your hosting platform (e.g., Render → **New → Web Service** → connect your GitHub repo):

| Setting | Value |
| :--- | :--- |
| **Runtime / Environment** | `Docker` |
| **Root Directory / Build Context** | `Backend` |
| **Dockerfile Path** | `Dockerfile` (or `Backend/Dockerfile` if context is repo root) |
| **Docker Target Stage** | `production` (default final stage) |
| **Start Command** | Leave blank (uses Dockerfile `CMD ["node", "src/index.js"]`) |
| **Exposed Port** | `4000` (listens on `0.0.0.0:$PORT`) |
| **Health Check Path** | `/health` |

### Backend Environment Variables
Set these in your hosting dashboard (never in Git):

| Variable | Example Value | Notes |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Enables secure cookie defaults & hides 5xx stack details |
| `PORT` | `4000` | Cloud hosts may auto-inject this |
| `CLIENT_URL` | `https://your-frontend.onrender.com` | Exact frontend origin (update after Frontend deploys; comma-separated allowed) |
| `COOKIE_SECURE` | `true` | Required for HTTPS cookies |
| `COOKIE_SAME_SITE` | `lax` | Works because the frontend forwards `/api` |
| `MONGODB_URI` | `mongodb+srv://user:pass@cluster.mongodb.net/XseTrack?retryWrites=true&w=majority` | Must be a replica set (Atlas) |
| `REDIS_URL` | `rediss://default:...@...upstash.io:6379` | Optional; falls back to MongoDB if empty |
| `ACCESS_TOKEN_SECRET` | *(strong random 64-char hex)* | Generate fresh for production |
| `ACCESS_TOKEN_EXPIRY` | `1d` | JWT access lifetime |
| `REFRESH_TOKEN_SECRET` | *(different strong random 64-char hex)* | Generate fresh for production |
| `REFRESH_TOKEN_EXPIRY` | `7d` | JWT refresh lifetime |
| `CLOUDINARY_CLOUD_NAME` | *(from Cloudinary)* | Required for avatars/icons |
| `CLOUDINARY_API_KEY` | *(from Cloudinary)* | Required for avatars/icons |
| `CLOUDINARY_API_SECRET` | *(from Cloudinary)* | Required for avatars/icons |
| `GOOGLE_USER` | *(your Gmail address)* | Sender address |
| `GOOGLE_CLIENT_ID` | *(from Google Cloud)* | OAuth2 client ID |
| `GOOGLE_CLIENT_SECRET` | *(from Google Cloud)* | OAuth2 client secret |
| `GOOGLE_REFRESH_TOKEN` | *(from OAuth2 Playground)* | OAuth2 refresh token |
| `ADMIN_EMAIL` | *(optional)* | Receives support form emails (defaults to `GOOGLE_USER`) |

### Verify the Backend
Once deployed, note your backend URL (e.g., `https://xsetrack-api.onrender.com`) and test:
```bash
curl https://xsetrack-api.onrender.com/health
```
Expected response (`200 OK`):
```json
{
  "status": "ok",
  "uptime": 12,
  "timestamp": "...",
  "services": {
    "mongodb": "connected",
    "redis": "ready"
  }
}
```

---

## 4. Deploy the Frontend Service

Create a **second, separate** Web Service from the same GitHub repo:

| Setting | Value |
| :--- | :--- |
| **Runtime / Environment** | `Docker` |
| **Root Directory / Build Context** | `Frontend` |
| **Dockerfile Path** | `Dockerfile` (or `Frontend/Dockerfile` if context is repo root) |
| **Docker Target Stage** | `production` (default final stage) |
| **Start Command** | Leave blank (uses Dockerfile `CMD ["nginx", "-g", "daemon off;"]`) |
| **Exposed Port** | `8080` (unprivileged Nginx) |
| **Health Check Path** | `/health` |

### Frontend Environment Variables

| Variable | Value | Notes |
| :--- | :--- | :--- |
| `BACKEND_URL` | `https://xsetrack-api.onrender.com` | No trailing slash, no `/api/v1` |
| `PORT` | `8080` | Matches the Nginx port |

`VITE_API_BASE_URL` defaults to `/api/v1`, so you do not need to set it.

### Verify the Frontend
1. Open your frontend URL (e.g., `https://xsetrack-web.onrender.com`).
2. Test `https://xsetrack-web.onrender.com/health` → should return `ok`.
3. Refresh directly on a nested route like `/about` or `/authentication/login` → should load the page (not a Nginx 404).

---

## 5. Connect Frontend & Backend

1. Copy your live **Frontend URL** (no trailing slash, e.g., `https://xsetrack-web.onrender.com`).
2. Go back to your **Backend** service environment variables and set `CLIENT_URL` to that exact Frontend URL.
3. Restart/redeploy the Backend service.
4. Open the Frontend in your browser → DevTools (`F12`) → **Network** tab:
   - Sign in / load `/users/current-user` and confirm requests go to `<your frontend URL>/api/v1/...`.
   - Confirm cookies are stored (`HttpOnly`, `Secure`, `SameSite=Lax`).
   - Confirm refreshing the page keeps you logged in.

---

## 6. Common Troubleshooting

- **CORS error in browser:** `CLIENT_URL` on Backend doesn't exactly match your browser URL (check `https://` vs `http://`, typo, or subdomain).
- **502/504 on `/api`:** Check `BACKEND_URL` on the Frontend service, or wait for the sleeping backend to wake.
- **401 immediately after login:** Check `COOKIE_SECURE=true` and `COOKIE_SAME_SITE=lax` on Backend, and verify both sites use `https://`.
- **OTP email fails:** Read the backend log. `invalid_grant` means the refresh token expired; a 403 usually means Gmail API is not enabled.
- **503 on `/health` with `mongodb: disconnected`:** Verify `MONGODB_URI` and MongoDB Atlas Network Access (`0.0.0.0/0`).
- **Redis shows `connecting`/`reconnecting`:** Verify Upstash URL starts with `rediss://` (double `s`). The app continues working via MongoDB fallback even if Redis is down.
