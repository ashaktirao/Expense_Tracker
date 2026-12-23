# syntax=docker/dockerfile:1

FROM node:24-alpine AS base
WORKDIR /usr/src/app

# ---------------------------------------------------------------------------
# Development stage (used locally with docker-compose.dev.yml / Vite HMR)
# ---------------------------------------------------------------------------
FROM base AS development
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host"]

# ---------------------------------------------------------------------------
# Builder stage (compiles React app into optimized static files in /dist)
# ---------------------------------------------------------------------------
FROM base AS builder
COPY package*.json ./
RUN npm ci
COPY . .

# Vite embeds VITE_* env vars into the JS bundle AT BUILD TIME (not runtime!).
#   The default /api/v1 is forwarded to the backend by Nginx (see nginx.conf).
ARG VITE_API_BASE_URL=/api/v1
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

RUN npm run build

# ---------------------------------------------------------------------------
# Production stage (tiny, non-root unprivileged Nginx serving static files)
# ---------------------------------------------------------------------------
FROM nginxinc/nginx-unprivileged:1.27-alpine AS production

# Files in templates/ get ${BACKEND_URL} substituted when the container starts.
# Set BACKEND_URL to the backend origin, with NO trailing slash and no path.
ENV BACKEND_URL=http://127.0.0.1:4000
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --chown=nginx:nginx --from=builder /usr/src/app/dist /usr/share/nginx/html

# Unprivileged Nginx listens on 8080 instead of privileged port 80
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
