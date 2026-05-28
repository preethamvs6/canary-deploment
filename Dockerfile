# ==========================================
# STAGE 1: Build React static assets with Node.js
# ==========================================
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency configuration
COPY package.json ./

# Install dependencies (frozen lock file or standard install)
RUN npm install

# Copy application source files
COPY . .

# Receive build-time environment arguments (Stable v1 vs Canary v2)
ARG VITE_APP_VERSION=v1
ENV VITE_APP_VERSION=$VITE_APP_VERSION

# Build production assets
RUN npm run build

# ==========================================
# STAGE 2: Lightweight web server using Nginx
# ==========================================
FROM nginx:alpine

# Copy custom server configuration supporting React routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy production static assets from Stage 1
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

# Run nginx in foreground mode
CMD ["nginx", "-g", "daemon off;"]
