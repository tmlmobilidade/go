# syntax=docker/dockerfile:1

# CI supplies a digest. Local builds can override this tag with a locally built toolchain.
ARG TOOLCHAIN_IMAGE=ghcr.io/tmlmobilidade/go-nodejs-toolchain:prd

# -----------------------------------------------------------------------------
# App workspace selection
# -----------------------------------------------------------------------------

FROM ${TOOLCHAIN_IMAGE} AS pruner
ARG MODULE
ARG APP

# Keep the full checkout out of the exported layers. SQL lives outside the
# workspace graph, so collect it separately from Turbo's build inputs.
RUN --mount=type=bind,target=/app \
    turbo prune --docker "@tmlmobilidade/go-${MODULE}-${APP}" --out-dir=/out && \
    mkdir -p "/assets/modules/${MODULE}" && \
    if [ -d "modules/${MODULE}/sql" ]; then \
        cp -a "modules/${MODULE}/sql" "/assets/modules/${MODULE}/"; \
    fi

# -----------------------------------------------------------------------------
# Dependency installation and compilation
# -----------------------------------------------------------------------------

FROM ${TOOLCHAIN_IMAGE} AS builder

# Turbo puts workspace manifests and the pruned lockfile in out/json. Copying
# these first lets source-only changes reuse the complete npm install layer.
COPY --from=pruner /out/json/ ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund

# Bring in sources and build arguments only after dependency installation.
COPY --from=pruner /out/full/ ./
ARG MODULE
ARG APP
ARG ENVIRONMENT

# Persist downloaded Go modules and compiled objects on the current builder.
RUN --mount=type=cache,target=/root/go/pkg/mod \
    --mount=type=cache,target=/root/.cache/go-build \
    turbo run build --filter="@tmlmobilidade/go-${MODULE}-${APP}"

# Trim the installed dependency tree and built workspaces before packaging.
# Turbo prune only keeps workspace roots the app needs, so mkdir the expected
# roots before the runner COPY (e.g. packages/ is absent when only packages-nodejs is used).
RUN --mount=type=bind,source=.github/templates/docker/scripts,target=/scripts \
    --mount=type=cache,target=/root/.npm \
    npm prune --no-audit --no-fund && \
    node /scripts/trim-node-modules.js /app/node_modules && \
    node /scripts/trim-workspaces.js /app/packages /app/modules /app/packages-nodejs && \
    mkdir -p /app/packages /app/packages-nodejs /app/modules

# -----------------------------------------------------------------------------
# Deployment version
# -----------------------------------------------------------------------------

# Stamp the runtime manifest after compilation. CI refreshes this stage on
# every run so an unchanged app still gets its deployment timestamp.
FROM builder AS version

RUN --mount=type=cache,target=/root/.npm \
    npx @tmlmobilidade/repo-version --output="/app/modules/${MODULE}/apps/${APP}/package.json"

# -----------------------------------------------------------------------------
# Production image
# -----------------------------------------------------------------------------

FROM gcr.io/distroless/nodejs24-debian13 AS runner

WORKDIR /app

ARG ENVIRONMENT
ARG MODULE
ARG APP

ENV ENVIRONMENT=${ENVIRONMENT}
ENV MODULE=${MODULE}
ENV APP=${APP}
ENV NODE_ENV=production

# Place the stamped manifest at the application root for the Node entry point.
COPY --from=version /app/modules/${MODULE}/apps/${APP}/package.json ./package.json

# Preserve workspace paths so npm symlinks resolve inside the runtime image.
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/packages-nodejs ./packages-nodejs
COPY --from=version /app/modules ./modules

# Restore module SQL assets and place the selected app at the entry point.
COPY --from=pruner /assets/ ./
COPY --from=builder /app/modules/${MODULE}/apps/${APP}/dist ./dist

CMD ["./dist/index.js"]
