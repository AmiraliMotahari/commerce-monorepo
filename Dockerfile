# ============================================
# Stage 1: Dependencies Installation Stage
# ============================================

# Bun + Next.js standalone production image (monorepo)

FROM oven/bun:1.4.5 AS dependencies

# Set working directory
WORKDIR /app

# Copy workspace manifests first to leverage Docker's caching mechanism
COPY package.json bun.lock ./
COPY apps/storefront/package.json ./apps/storefront/package.json
COPY apps/admin/package.json ./apps/admin/package.json
COPY packages/ui/package.json ./packages/ui/package.json
COPY packages/server/package.json ./packages/server/package.json

# Install project dependencies with frozen lockfile for reproducible builds
RUN bun install --frozen-lockfile

# ============================================
# Stage 2: Build Next.js application in standalone mode
# ============================================

FROM oven/bun:1.4.5 AS builder

# Set working directory
WORKDIR /app

# Workspace directory to build (apps/storefront or apps/admin)
ARG APP_DIR=apps/storefront

# Copy project dependencies and workspace manifests from dependencies stage
COPY --from=dependencies /app ./

# Copy application source code
COPY . .

ENV NODE_ENV=production

# Next.js collects completely anonymous telemetry data about general usage.
# Learn more here: https://nextjs.org/telemetry
# Uncomment the following line in case you want to disable telemetry during the build.
# ENV NEXT_TELEMETRY_DISABLED=1

ARG NEXT_PUBLIC_SITE_URL=
ARG NEXT_PUBLIC_APP_NAME=
ARG BACKEND_URL=
ARG LOG_LEVEL=info
ARG NEXT_OUTPUT=standalone

ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_APP_NAME=$NEXT_PUBLIC_APP_NAME \
    BACKEND_URL=$BACKEND_URL \
    LOG_LEVEL=$LOG_LEVEL \
    NEXT_TELEMETRY_DISABLED=1 \
    NODE_ENV=production \
    NEXT_OUTPUT=$NEXT_OUTPUT

# Build the selected workspace app directly (workspace packages are transpiled by Next)
RUN bun run --filter "@shop/${APP_DIR##*/}" build

# ============================================
# Stage 3: Run Next.js application
# ============================================

FROM oven/bun:1.4.5 AS runner

# Set working directory
WORKDIR /app

# Workspace directory produced by the builder stage
ARG APP_DIR=apps/storefront
ENV APP_DIR=${APP_DIR}

# Next.js collects completely anonymous telemetry data about general usage.
# Learn more here: https://nextjs.org/telemetry
# Uncomment the following line in case you want to disable telemetry during the run time.
# ENV NEXT_TELEMETRY_DISABLED=1

# Set production environment variables
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# Copy standalone output (traced from the monorepo root)
COPY --from=builder --chown=bun:bun /app/${APP_DIR}/.next/standalone ./

# Copy production assets alongside the app inside the standalone tree
COPY --from=builder --chown=bun:bun /app/${APP_DIR}/public ./${APP_DIR}/public
COPY --from=builder --chown=bun:bun /app/${APP_DIR}/.next/static ./${APP_DIR}/.next/static

# Set the correct permission for prerender cache
RUN mkdir -p ${APP_DIR}/.next && chown bun:bun ${APP_DIR}/.next

# Switch to non-root user for security best practices
USER bun

# Expose port 3000 to allow HTTP traffic
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
    CMD bun -e "require('http').get('http://127.0.0.1:'+(process.env.PORT||'3000'),r=>process.exit(r.statusCode<500?0:1)).on('error',()=>process.exit(1))"

# Start the Next.js standalone server with Bun
CMD ["sh", "-c", "exec bun ${APP_DIR}/server.js"]
