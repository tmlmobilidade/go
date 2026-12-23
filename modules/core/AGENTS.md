# Core

Core owns platform identity, agencies, organizations, users, roles and extraction jobs. Start with [CoreDatabase](../../packages/interfaces/godb/src/databases/core.ts) and the [agency routes](apps/api/src/endpoints/agencies/routes.ts).

- Trace permission changes through the [catalog](../../packages/types/permissions/src/catalog.ts), role assignment, server checks and UI capabilities. Test a denied action and a scoped user. A list projection can expose less than the stored agency.
- Check Hub consumers before changing agency open-data settings. Keep platform endpoints under their existing namespace.
- The [extraction worker](apps/extractions-worker/src/index.ts) resolves a job through [versions](apps/extractions-worker/src/versions.ts). Keep historical job versions runnable. Test failure cleanup, heartbeat shutdown, attachment persistence and notification retries with fake storage and email.
- Run `npm run lint --workspace=modules/core/apps/api` for API edits. For frontend work follow the [nested guide](apps/frontend/AGENTS.md) and check a list, detail and authorized mutation.
