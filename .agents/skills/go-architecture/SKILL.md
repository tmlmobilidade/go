---
name: go-architecture
description: GO monorepo architecture. Load when deciding where new code belongs (shared package, module package, or app), adding a module, an app or a package, wiring a worker, tracing a dependency between modules and packages, or running or building part of the repo.
---

Use the working tree and workspace package.json files as the source of truth. Check `modules/*/apps/*` for deployables, `packages/*/*` for shared libraries and `cli/*` for repository tools.

## Three layers, one direction

```
modules/<module>/apps/<app>          @tmlmobilidade/go-<module>-<app>        deployable
        ↓ may import
modules/<module>/packages/<name>     @tmlmobilidade/go-<module>-pckg-<name>  module-internal library
        ↓ may import
packages/<kind>/<name>           @tmlmobilidade/go-<kind>-<name>         shared library
packages/legacy/<name>               @tmlmobilidade/<name>                   shared library (older tier)
```

Imports flow downward only. An app imports module packages and shared packages. A module package imports shared packages. A shared package imports other shared packages. Nothing imports an app, and nothing outside a module imports that module's packages: no module package is used by another module today, and that stays true.

Two modules talk through three channels: a shared package (a type in `packages/types/<domain>`, a client, a provider), the database (`goDb` collections), or HTTP (`API_REGISTRY`). A module that needs another module's logic asks for it to be lifted into `packages`.

## Shared packages

Use [go-packages](../go-packages/SKILL.md) for workspace setup and exports, [go-types](../go-types/SKILL.md) for domain contracts and [go-database](../go-database/SKILL.md) for storage and queries.

`packages/<kind>/<name>` is the current tier, organised by kind:

| Kind | Holds | Examples |
|---|---|---|
| `types` | entities, DTOs, Zod schemas, enums per domain | `go-types-core`, `go-types-operation`, `go-types-shared`, `go-types-permissions`, `go-types-gtfs` |
| `clients` | connections to one external system | `go-clients-fastify`, `go-clients-mongo`, `go-clients-clickhouse`, `go-clients-rabbitmq`, `go-clients-redis`, `go-clients-oci-storage` |
| `interfaces` | typed data access on top of a client | `go-interfaces-godb` (GO's MongoDB, one class per module database), `go-interfaces-labdb` (ClickHouse analytics), `go-interfaces-rawdb`, `go-interfaces-cachedb` |
| `providers` | a service composed from clients and interfaces | `go-providers-auth`, `go-providers-emails`, `go-providers-storage`, `go-providers-ai` |
| `utils` | helpers and runtime tooling | `go-utils-dates`, `go-utils-exec`, `go-utils-sql`, `go-utils-zip`, `go-utils-tsconfig` |
| `extractions` | extraction task implementations run by the extractions worker | `go-extractions-offer-gtfs` |
| `consts` | module settings, environment and generated URLs | `go-consts-configs`, `go-consts-environment`, `go-consts-registries` |
| `ui` | theme, analytics and frontend helpers | `go-ui-styles`, `go-ui-analytics`, `go-ui-utils` |

For shared components and hooks, `@tmlmobilidade/ui` still lives in `packages/legacy/ui`. Prefer current domain types, goDb, and go-utils-exec over legacy types, interfaces and writers.

For operational dates, geography, GTFS import and validation, files, logging and timers, look under `packages/utils/{dates,geo,import-gtfs,gtfs-validator,files,telemetry}`. For SSH, SQLite and messaging, check `packages/clients`. Inspect the package exports before adding a dependency.

Shared packages are published to npm from the `publish-packages` workflow and consumed inside the repo through workspaces with `"*"` versions.

## Modules

A module is a domain area. For example, core owns users and agencies, operation owns rides and alerts, and infrastructure owns stops.

```
modules/<module>/
├── apps/         ← one folder per deployable
├── packages/     ← optional: types, utils, and other libraries shared by this module's apps
└── sql/          ← optional: ClickHouse queries read through sqlPath() from go-utils-sql
```

Check these integration points when adding a module. Register only what its apps use.

1. `packages/consts/configs/src/modules/module-configs.ts` `MODULE_CONFIGS`: ports, URLs and CORS per environment, read through `getModuleConfig(module, key)`.
2. `packages/interfaces/godb/src/databases/<module>.ts`: its MongoDB database and collections.
3. `PermissionCatalog` in `go-types-permissions`: its scopes and actions.
4. Root `package.json`: `build:<module>`, `dev:<module>`, `dev:<module>:ui`, `dev:<module>:<app>` scripts, plus a `commitlint` scope.

Module packages carry what only this module's apps share: `types` for list items and filter DTOs that the API produces and the frontend consumes, `utils` for helpers shared by its workers. A type needed by a second module moves up to `packages/types/<domain>`.

## Three kinds of app

Use `@tmlmobilidade/go-<module>-<app>` for apps. Mirror a sibling’s scripts and `@tmlmobilidade/go-utils-tsconfig` preset. Check the root eslint.config.mjs and local overrides. Use `.js` for relative Node ESM imports.

| Kind | Folder | Runtime | Served at | Skill |
|---|---|---|---|---|
| frontend | `apps/frontend` (or `frontend-<name>`) | Next.js, `basePath: /<module>`, `frontend_port` | `<host>/<module>` | `go-frontend` |
| api | `apps/api` | Fastify through `FastifyService`, `api_port` | `<host>/<module>/api` | `go-api` |
| worker | `apps/<subject>-<verb>` | plain Node process, `tsx watch src/index.ts` in dev, `node dist/index.js` in prod | no public URL | `go-workers` |

For scheduled jobs, backfills and streams, use [go-workers](../go-workers/SKILL.md). Keep the lifecycle in src/index.ts and individual operations in src/tasks. Use [go-telemetry](../go-telemetry/SKILL.md) for logging, metrics and health signals.

## Build, run, deploy

See [go-testing](../go-testing/SKILL.md) for workspace test discovery and isolated verification.

- **Turborepo** with `build` depending on `^build`, so packages build before apps. For packages consumed from `dist`, after editing a package, rebuild it (`turbo run build --filter=<package>` or `npm run build:<module>:pckg`) before the app sees the change.
- `npm run repo:init` installs dependencies, builds, generates routes and rebuilds. `npm run dev:<module>:ui` runs the API and frontend of one module; `npm run dev:<module>:<app>` runs one worker. Many dev scripts wrap `repo:load-env-stg`, which loads `environments/stg/.env.stg` with `ENVIRONMENT=dev`.
- **Routes are generated.** `packages/consts/registries` is written by `npm run repo:registries` (`cli/repo-registries`) from every `page.tsx` under a frontend's `src/app` and every `routes.ts` under an API's `src/endpoints`, using each file's `NAMESPACE`. Add the page or route file, run the script, and the `PAGE_REGISTRY` / `API_REGISTRY` key appears.
- **Deployment** is one container per app. CI discovers `modules/*/apps/*`, runs `turbo prune --docker` for `@tmlmobilidade/go-<module>-<app>`, and builds `ghcr.io/tmlmobilidade/go-<module>-<app>`. Apps whose folder starts with `frontend` use `.github/templates/docker/frontend.dockerfile`; every other app uses `nodejs.dockerfile`; an app-local `Dockerfile` overrides both. The container receives `ENVIRONMENT`, `MODULE` and `APP`.

## Where new code goes

| Need | Location |
|---|---|
| Entity, DTO or schema used by more than one module | `packages/types/<domain>` |
| List item or filter DTO for one module's API and frontend | `modules/<module>/packages/types` |
| Helper shared by several apps of one module | `modules/<module>/packages/utils` |
| Pure helper shared across modules | `packages/utils/<name>` |
| Service composed from clients (email, storage, auth) | `packages/providers/<name>` |
| Connection to a new external system | `packages/clients/<name>`, typed access in `packages/interfaces/<name>` |
| New MongoDB collection | `packages/interfaces/godb/src/databases/<module>.ts` |
| Background job | new worker in `modules/<module>/apps/<subject>-<verb>` plus a `dev:<module>:<app>` script |
| UI component reused across frontends | `packages/legacy/ui` |
| Constant referenced by more than one app | `packages/consts` |

## Do not

- **No import across modules.** Code needed by two modules lifts into `packages`; data crosses through `goDb` or `API_REGISTRY`.
- **No app importing another app**, including the same module's API from a worker. Shared logic goes to the module's `packages/`.
- **No shared package depending on a module**, and no Node package depending on `@tmlmobilidade/ui`.
- **No hand edits to `packages/consts/registries`.** Run `npm run repo:registries`.
- **No new dependency on `@tmlmobilidade/types`, `interfaces`, `mongo`, `controllers` or `writers`.** Use the `go-types-*`, `go-interfaces-godb` and `go-utils-exec` successors.
- **No `@mantine/*` outside the shared UI layer**, no `fastify` outside `go-clients-fastify` except a coordinator's internal server.
- **No hardcoded ports, hosts or URLs.** `getModuleConfig(module, key)` and the generated routes resolve them per environment.
- **No secrets or `.env` files in code or git.** Runtime configuration comes from `environments/<env>/` through the dev scripts, and from the container environment in deployment.
- **No relative imports that climb out of `src`.** A workspace package is imported by its name.
