# ── Stage 1: Build ──────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies first (cached layer)
COPY package*.json ./
RUN npm ci --ignore-scripts

# Copy source and compile TypeScript
COPY . .
RUN npm run build

# Prune dev dependencies so production image stays lean
RUN npm prune --production

# ── Stage 2: Production ──────────────────────────────────────────────────────
FROM node:20-alpine AS production

# Non-root user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

# Copy only what runtime needs
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

USER appuser

# SnapDeploy / cloud containers expect the app to bind to $PORT (defaults to 8000)
ENV PORT=8000
ENV NODE_ENV=production

EXPOSE 8000

CMD ["node", "dist/main"]
