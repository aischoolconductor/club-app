# ─── Builder stage ───────────────────────────────────────────────────────────
FROM oven/bun:1.2 AS builder

WORKDIR /app
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile

COPY . .
RUN bun run build

# ─── Runtime stage ───────────────────────────────────────────────────────────
FROM oven/bun:1.2-slim AS runtime

WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
COPY --from=builder /app/src/db/migrations ./src/db/migrations

ENV NODE_ENV=production
EXPOSE 3001

CMD ["bun", "run", "dist/index.js"]
