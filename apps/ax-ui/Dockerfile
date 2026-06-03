# syntax=docker/dockerfile:1.7
# Build context: monorepo root (`bun-setup-poc/`).
# Build:  docker build -f apps/ax-ui/Dockerfile -t ax-ui:local .

ARG BUN_VERSION=1.3.14

FROM oven/bun:${BUN_VERSION}-alpine AS deps
WORKDIR /repo
COPY package.json bun.lock ./
COPY apps/ax-ui/package.json apps/ax-ui/package.json
COPY packages/shared/package.json packages/shared/package.json
COPY packages/kds/package.json packages/kds/package.json
RUN bun install --frozen-lockfile --ignore-scripts

FROM oven/bun:${BUN_VERSION}-alpine AS builder
WORKDIR /repo
COPY --from=deps /repo/node_modules ./node_modules
COPY --from=deps /repo/apps/ax-ui/node_modules ./apps/ax-ui/node_modules
COPY --from=deps /repo/packages/shared/node_modules ./packages/shared/node_modules
COPY --from=deps /repo/packages/kds/node_modules ./packages/kds/node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN cd apps/ax-ui && bun --bun next build

FROM oven/bun:${BUN_VERSION}-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs
COPY --from=builder --chown=nextjs:nodejs /repo/apps/ax-ui/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /repo/apps/ax-ui/.next/static ./apps/ax-ui/.next/static
USER nextjs
EXPOSE 3000
CMD ["bun", "apps/ax-ui/server.js"]
