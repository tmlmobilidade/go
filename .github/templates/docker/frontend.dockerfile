# syntax=docker/dockerfile:1

# CI supplies a digest. Local builds can override this tag with a locally built toolchain.
ARG TOOLCHAIN_IMAGE=ghcr.io/tmlmobilidade/go-frontend-toolchain:prd

FROM ${TOOLCHAIN_IMAGE} AS base


# # #
# MODULE CONFIGURATION

ARG MODULE
ARG APP

ENV MODULE=${MODULE}
ENV APP=${APP}


# # #
# ENVIRONMENT ARGUMENTS

ARG ENVIRONMENT

ENV ENVIRONMENT=${ENVIRONMENT}
ENV NEXT_PUBLIC_ENVIRONMENT=${ENVIRONMENT}


# # #
# PRUNER STAGE

FROM base AS pruner

ARG MODULE
ARG APP

WORKDIR /app

# Copy everything including package-lock.json from workflow cache
COPY . .

RUN turbo prune --docker @tmlmobilidade/go-${MODULE}-${APP}


# # #
# BUILDER STAGE

FROM base AS builder

ARG MODULE
ARG APP

WORKDIR /app

# First install the dependencies (as they change less often)
COPY --from=pruner /app/out/json/ .
RUN npm ci --foreground-scripts --verbose

COPY .github/templates/docker/scripts /app/.docker/scripts

# Build the app
COPY --from=pruner /app/out/full/ .

COPY assets /app/assets

FROM builder AS version

RUN npx @tmlmobilidade/repo-version --output=/app/modules/${MODULE}/apps/${APP}/package.json

RUN turbo run build --filter=@tmlmobilidade/go-${MODULE}-${APP}

# Ensure public/ exists even when the app has no local public files (runner COPY needs it).
RUN mkdir -p /app/modules/${MODULE}/apps/${APP}/public

RUN node /app/.docker/scripts/trim-node-modules.js /app/modules/${MODULE}/apps/${APP}/.next/standalone/node_modules
RUN node /app/.docker/scripts/trim-workspaces.js /app/modules/${MODULE}/apps/${APP}/.next/standalone/packages /app/modules/${MODULE}/apps/${APP}/.next/standalone/modules

# Stable entrypoint for distroless (no shell to expand MODULE/APP at runtime)
RUN ln -s "modules/${MODULE}/apps/${APP}/server.js" "/app/modules/${MODULE}/apps/${APP}/.next/standalone/server.js"


# # #
# RUNNER STAGE

FROM gcr.io/distroless/nodejs24-debian13 AS runner

ARG MODULE
ARG APP

WORKDIR /app

ENV NODE_ENV=production

COPY --from=version --chown=nonroot:nonroot /app/modules/${MODULE}/apps/${APP}/public ./modules/${MODULE}/apps/${APP}/public
COPY --from=version --chown=nonroot:nonroot /app/assets ./modules/${MODULE}/apps/${APP}/public/shared
COPY --from=version --chown=nonroot:nonroot /app/modules/${MODULE}/apps/${APP}/.next/standalone ./
COPY --from=version --chown=nonroot:nonroot /app/modules/${MODULE}/apps/${APP}/.next/static ./modules/${MODULE}/apps/${APP}/.next/static

USER nonroot

# Distroless entrypoint is node; server.js is a symlink into the app path.
CMD ["server.js"]
