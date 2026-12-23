# Expense Tracker (XseTrack)

Full-stack expense, category, and budget tracking web application built with **React + Vite + Tailwind CSS** (Frontend) and **Node.js + Express 5 + MongoDB + Redis** (Backend). Both services are independently containerized with Docker for production deployment.

---

## Project Structure

```text
Expense_Tracker/
├── Backend/                 # Express 5 API (Node.js 24, Mongoose, ioredis, Cloudinary, Nodemailer)
│   ├── Dockerfile           # Multi-stage Dockerfile (development & non-root production)
│   ├── .dockerignore
│   └── .env.example
├── Frontend/                # React 19 + Vite 7 SPA (served by unprivileged Nginx in production)
│   ├── Dockerfile           # Multi-stage Dockerfile (development, builder, production)
│   ├── nginx.conf           # SPA fallback, gzip, caching, security headers, /health
│   ├── .dockerignore
│   └── .env.example
├── docker-compose.yml       # Production-like local integration stack
├── docker-compose.dev.yml   # Local development stack with hot reload
└── DEPLOYMENT.md            # Step-by-step cloud deployment guide
```

---

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (with Docker Compose v2)
- Copy `Backend/.env.example` → `Backend/.env` and fill in your credentials (Cloudinary, Gmail OAuth2, JWT secrets).

---

## Running Locally with Docker Compose

### Option 1: Development Mode (Hot Reload)
Starts MongoDB (`rs0` replica set), Redis, Backend (`nodemon` on `:4000`), and Frontend (`vite` on `:5173`):

```bash
docker compose -f docker-compose.dev.yml up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000/api/v1
- Health Check: http://localhost:4000/health

### Option 2: Production-Like Mode (Nginx + Optimized Node.js)
Builds and runs the exact production container targets locally:

```bash
docker compose up --build
```

- Frontend (Nginx): http://localhost:8080
- Backend API: http://localhost:4000/api/v1
- Backend Health: http://localhost:4000/health
- Frontend Health: http://localhost:8080/health

To stop containers:
```bash
docker compose down
```
*(Add `-v` only if you want to wipe local MongoDB/Redis volumes.)*

---

## Building Images Independently

```bash
# Backend production image
docker build --target production -t expense-tracker-backend:prod ./Backend

# Frontend production image (pass your backend URL at build time!)
docker build --target production \
  --build-arg VITE_API_BASE_URL=https://your-backend.example.com/api/v1 \
  -t expense-tracker-frontend:prod ./Frontend
```

---

## Cloud Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for step-by-step instructions to deploy the Backend and Frontend as two independent services using MongoDB Atlas and Upstash Redis.
