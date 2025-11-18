# Multi-stage build for Trading Annotation Tool
FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# Install build dependencies for better-sqlite3 and other native modules
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    sqlite \
    sqlite-dev

# Copy package files
COPY package*.json ./

# Install dependencies (including devDependencies for build)
RUN npm ci && \
    npm cache clean --force

# Copy application source
COPY . .

# Build the React application
RUN npm run build

# Production stage
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Install runtime dependencies for better-sqlite3
RUN apk add --no-cache \
    sqlite \
    sqlite-libs

# Install all dependencies (production needs concurrently for start script)
COPY package*.json ./
RUN apk add --no-cache python3 make g++ && \
    npm ci && \
    npm cache clean --force && \
    apk del python3 make g++

# Copy built application from builder
COPY --from=builder /app/build ./build

# Copy server files
COPY server ./server

# Create directory for SQLite database
RUN mkdir -p /app/data

# Expose ports
# 3000 - React frontend (served by Express in production)
# 5000 - Backend API
EXPOSE 3000 5000

# Set environment variables
ENV NODE_ENV=production
ENV PORT=5000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/api/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1); })"

# Start the backend server (which also serves the production React build)
CMD ["node", "server/index.js"]
