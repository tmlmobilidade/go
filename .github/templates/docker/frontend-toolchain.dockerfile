# syntax=docker/dockerfile:1

# Match the runtime's Node ABI and Debian release for native modules.
FROM node:24-trixie-slim AS toolchain
WORKDIR /app

RUN apt-get update && \
    apt-get install -y --no-install-recommends ca-certificates python3 build-essential && \
    rm -rf /var/lib/apt/lists/*

# Use the Turbo version declared by the monorepo for pruning and building.
RUN --mount=type=bind,source=package.json,target=/app/package.json \
    --mount=type=cache,target=/root/.npm \
    npm install --global --no-audit --no-fund "turbo@$(node -p "require('./package.json').devDependencies.turbo")"
