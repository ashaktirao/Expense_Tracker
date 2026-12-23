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

> **Important Email Note (SMTP Block on Render Free Tier):**  
> Render blocks outbound SMTP ports (`25`, `465`, `587`) on free web services. Because this app currently sends emails with Nodemailer SMTP (`service: "gmail"`), OTP/support emails will time out on Render Free unless you either:
> 1. Switch email sending to an **HTTPS API** (port `443`, never blocked) such as **Resend** or **Brevo** (free tiers available) or the **Gmail REST API**, **or**
> 2. Host the backend on a provider/plan that allows outbound SMTP (`465`/`587`).

### Custom Domain Options
- **Start free (recommended first):** Use the free HTTPS URLs provided by your host (e.g., `https://xsetrack-api.onrender.com` and `https://xsetrack-web.onrender.com`). Because cross-site cookies are configured (`SameSite=None; Secure`), login/refresh works automatically.
- **Free custom domains later:**
  - **Students:** GitHub Student Developer Pack includes 1 year free domain registrations (e.g., Namecheap `.me`).
  - **Community free subdomains:** **DigitalPlat** (`.us.kg`, `.dpdns.org`, `.qzz.io`) or **eu.org** connected to **Cloudflare** DNS (free HTTPS/SSL).
  - **Note:** On shared hosting suffixes like `*.onrender.com`, two subdomains are still treated as **cross-site** by browsers, so keep `COOKIE_SAME_SITE=none` and `COOKIE_SECURE=true`. If you later use your own custom parent domain (`app.yourdomain.com` + `api.yourdomain.com`), you may tighten `COOKIE_SAME_SITE=lax`.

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
| `COOKIE_SAME_SITE` | `none` | Required when frontend & backend are on different sites |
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

### Critical: Build-Time Environment Variable (`VITE_API_BASE_URL`)
Vite **bakes `VITE_*` variables into the static JavaScript bundle during `docker build`**. Changing them at runtime has **no effect** — you must trigger a **rebuild** after changing it!

| Variable | Example Value | Where Configured |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | `https://xsetrack-api.onrender.com/api/v1` | Build argument / Env var passed during Docker build (must include `/api/v1`) |
| `PORT` | `8080` | Only if your host requires an explicit `PORT` env var to match Nginx |

> **Render Note:** Render passes Environment Variables marked during build as Docker build arguments (`--build-arg`). Make sure `VITE_API_BASE_URL` is set **before** deploying the frontend image.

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
   - Sign in / load `/users/current-user` and confirm requests go to your live backend URL (not `localhost`).
   - Confirm responses return `Access-Control-Allow-Origin` matching your Frontend URL and `Access-Control-Allow-Credentials: true`.
   - Confirm cookies are stored (`HttpOnly`, `Secure`, `SameSite=None`).
   - Confirm refreshing the page keeps you logged in.

---

## 6. Common Troubleshooting

- **CORS error in browser:** `CLIENT_URL` on Backend doesn't exactly match your browser URL (check `https://` vs `http://`, typo, or subdomain).
- **Frontend still calls `localhost:4000`:** `VITE_API_BASE_URL` was missing during `docker build` — rebuild the Frontend image after setting it.
- **401 immediately after login:** Check `COOKIE_SECURE=true` and `COOKIE_SAME_SITE=none` on Backend, and verify both sites use `https://`.
- **OTP email hangs/fails on Render Free:** Outbound SMTP ports `465`/`587` are blocked on Render Free — switch to an HTTPS email API (Resend/Brevo/Gmail REST API) or upgrade/use a host allowing SMTP.
- **503 on `/health` with `mongodb: disconnected`:** Verify `MONGODB_URI` and MongoDB Atlas Network Access (`0.0.0.0/0`).
- **Redis shows `connecting`/`reconnecting`:** Verify Upstash URL starts with `rediss://` (double `s`). The app continues working via MongoDB fallback even if Redis is down.
