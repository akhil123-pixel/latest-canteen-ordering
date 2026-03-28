# ── Backend Dockerfile ────────────────────────────────────────────────────────
# Multi-stage build: deps → runner
# Stage 1: Install dependencies
FROM node:18-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

# Stage 2: Runtime image
FROM node:18-alpine AS runner
WORKDIR /app

# Copy installed deps and source
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Ensure uploads directory exists
RUN mkdir -p uploads

EXPOSE 5000

CMD ["node", "src/server.js"]
