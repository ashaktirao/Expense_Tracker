# syntax=docker/dockerfile:1

FROM node:24-alpine AS base
WORKDIR /usr/src/app

# ---------------------------------------------------------------------------
# Development stage (used locally with docker-compose.dev.yml / hot reload)
# ---------------------------------------------------------------------------
FROM base AS development
COPY package*.json ./
RUN npm ci
COPY . .
RUN mkdir -p public/uploads/users public/uploads/categories public/temp
EXPOSE 4000
CMD ["npm", "run", "dev"]

# ---------------------------------------------------------------------------
# Production dependencies stage (keeps final image small and excludes devDeps)
# ---------------------------------------------------------------------------
FROM base AS deps
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# ---------------------------------------------------------------------------
# Production stage (minimal, non-root, ready for independent cloud hosting)
# ---------------------------------------------------------------------------
FROM node:24-alpine AS production

ENV NODE_ENV=production \
    PORT=4000

WORKDIR /usr/src/app

# Copy production dependencies and application source with non-root ownership
COPY --chown=node:node --from=deps /usr/src/app/node_modules ./node_modules
COPY --chown=node:node package*.json ./
COPY --chown=node:node src ./src
COPY --chown=node:node public ./public

# Ensure Multer temporary upload folders exist and are writable by `node` user
RUN mkdir -p public/uploads/users public/uploads/categories public/temp \
    && chown -R node:node public

# Run as non-root built-in `node` user for better container security
USER node

EXPOSE 4000

# Container health check hitting the Express /health endpoint
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "const p = process.env.PORT || 4000; fetch('http://127.0.0.1:' + p + '/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

# Run node directly so SIGTERM reaches the app cleanly (graceful shutdown)
CMD ["node", "src/index.js"]
