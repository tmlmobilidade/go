# syntax=docker/dockerfile:1

FROM node:24-trixie-slim AS workspace

WORKDIR /app
ARG WORKSPACE=@tmlmobilidade/go-infrastructure-organizer

RUN --mount=type=bind,source=package.json,target=/app/package.json \
    --mount=type=cache,target=/root/.npm \
    npm install --global --no-audit --no-fund "turbo@$(node -p "require('./package.json').devDependencies.turbo")"

FROM workspace AS pruner

RUN --mount=type=bind,target=/app \
    turbo prune --docker "$WORKSPACE" --out-dir=/out

FROM workspace AS builder

COPY --from=pruner /out/json/ ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund

COPY --from=pruner /out/full/ ./
RUN turbo run build --filter="$WORKSPACE"

RUN --mount=type=bind,source=.github/templates/docker/scripts,target=/scripts \
    --mount=type=cache,target=/root/.npm \
    npm prune --omit=dev --no-audit --no-fund && \
    node /scripts/trim-node-modules.js /app/node_modules && \
    node /scripts/trim-workspaces.js /app/packages /app/modules

RUN --mount=type=cache,target=/root/.npm \
    npx @tmlmobilidade/repo-version --output=/app/modules/infrastructure/apps/organizer/package.json

FROM node:24-trixie-slim AS runner

RUN apt-get update && \
    apt-get install -y --no-install-recommends ca-certificates osmium-tool && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

ARG ENVIRONMENT
ARG MODULE=infrastructure
ARG APP=organizer

ENV ENVIRONMENT=${ENVIRONMENT}
ENV MODULE=${MODULE}
ENV APP=${APP}
ENV NODE_ENV=production

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/modules ./modules
COPY --from=builder /app/modules/infrastructure/apps/organizer/package.json ./package.json
RUN ln -s modules/infrastructure/apps/organizer/dist ./dist

USER node
ENTRYPOINT ["node"]
CMD ["./dist/index.js"]
