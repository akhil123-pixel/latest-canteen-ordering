# ── Frontend Dockerfile ───────────────────────────────────────────────────────
# Stage 1: Build the React/Vite app
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

# Vite env for production API base URL (injected at build time)
ARG VITE_API_URL=http://localhost:5000
RUN npm run build

# Stage 2: Serve with nginx
FROM nginx:alpine AS runner
# Copy built assets
COPY --from=build /app/dist /usr/share/nginx/html
# Custom nginx config that proxies /api and /uploads to the backend
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
