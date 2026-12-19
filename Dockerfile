# ── Build stage ──────────────────────────────────────────────────────────────
# Pin the digest to prevent supply-chain drift.
# To update: docker pull node:24-bookworm-slim && docker inspect --format='{{index .RepoDigests 0}}' node:24-bookworm-slim
FROM node:24-bookworm-slim AS base

WORKDIR /app

# Install dependencies first (cached layer).
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts && npm cache clean --force

# Copy source last (most frequently changed).
COPY . .

# Non-root user for all stages.
RUN groupadd -r qsrl && useradd -r -g qsrl qsrl && chown -R qsrl:qsrl /app
USER qsrl

# ── Verifier stage ────────────────────────────────────────────────────────────
# Runs: typecheck + lint + tests + grade --mode dev --expect-binary
FROM base AS verifier
CMD ["npm", "run", "verify"]
