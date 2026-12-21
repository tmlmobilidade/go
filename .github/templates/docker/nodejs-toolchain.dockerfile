# syntax=docker/dockerfile:1

# -----------------------------------------------------------------------------
# Golang toolchain
# -----------------------------------------------------------------------------

# The builder copies the Go installation from this image for Go workspaces.
FROM golang:1.26 AS golang

# -----------------------------------------------------------------------------
# Shared Node.js build environment
# -----------------------------------------------------------------------------

# Match the runtime's Node ABI and Debian release for native modules.
FROM node:24-trixie-slim AS toolchain

WORKDIR /app

# node-gyp needs Python, make, and a C++ compiler when building better-sqlite3.
RUN apt-get update && \
    apt-get install -y --no-install-recommends ca-certificates python3 build-essential && \
    rm -rf /var/lib/apt/lists/*

COPY --from=golang /usr/local/go /usr/local/go
ENV PATH="/usr/local/go/bin:${PATH}"

# Use the Turbo version declared by the monorepo for both pruning and building.
RUN --mount=type=bind,source=package.json,target=/app/package.json \
    --mount=type=cache,target=/root/.npm \
    npm install --global --no-audit --no-fund "turbo@$(node -p "require('./package.json').devDependencies.turbo")"
