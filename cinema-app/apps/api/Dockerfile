# ── Stage 1: builder ─────────────────────────────────────────────────────────
FROM node:20-alpine AS builder
RUN npm install -g pnpm@9

WORKDIR /app

# Copy workspace manifests first — maximises layer cache for installs
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/types/package.json ./packages/types/
COPY apps/api/package.json       ./apps/api/

# Install all deps (devDeps required for build)
RUN pnpm install --frozen-lockfile

# Copy source
COPY packages/ ./packages/
COPY apps/api/ ./apps/api/

# Build shared types first, then compile NestJS to /app/apps/api/dist
RUN pnpm --filter @cinema/types build
RUN pnpm --filter api build

# ── Stage 2: runner ───────────────────────────────────────────────────────────
FROM node:20-alpine AS runner
RUN npm install -g pnpm@9

WORKDIR /app

# Copy workspace manifests for prod install
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/types/package.json ./packages/types/
COPY apps/api/package.json       ./apps/api/

# Production deps only — pnpm resolves @cinema/types as a workspace package
RUN pnpm install --frozen-lockfile --prod

# Copy compiled artifacts from builder stage
COPY --from=builder /app/apps/api/dist       ./apps/api/dist
COPY --from=builder /app/packages/types/dist ./packages/types/dist

WORKDIR /app/apps/api
EXPOSE 3001
CMD ["node", "dist/main"]
