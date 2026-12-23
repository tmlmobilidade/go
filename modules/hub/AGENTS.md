# Hub

Hub publishes public transport data, serves versioned APIs and hosts several independent frontends. Choose the specific publisher, API version and consuming app before editing.

- Follow [v1 contracts](../../packages/types/hub/src/v1/index.ts). Keep public schemas and formats compatible. Identify downstream JSON, GTFS or protobuf readers before changing keys.
- For ETA, trace [enabled agencies](apps/publish-eta/src/index.ts) through publication to the [stop handler](apps/api/src/endpoints/v1/eta/handlers/get-eta-by-stop-id.ts). Scope cache keys and reads by agency even when trip or stop IDs overlap. Preserve each organization’s visible agencies, expiration and freshness semantics.
- Website documentation lives in [frontend-docs](apps/frontend-docs/AGENTS.md). Follow its nested instructions. For Navegante app work check [its tests](apps/frontend-navegante-app/tests/README.md) and local scripts.
- For publication and API changes, run the relevant `npm test --workspace=modules/hub/apps/publish-eta` or `npm test --workspace=modules/hub/apps/api`. Use fixtures to check isolation and missing data.
