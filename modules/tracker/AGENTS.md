# Tracker

Tracker ingests operator-specific vehicle data. Follow the operator’s fetch or stream app, raw schema, parser and sync worker together. The [shared types](../../packages/types/vehicle-events/src/index.ts) distinguish original payloads from simplified events.

- In the [CIMTS fetcher](apps/pt-cimts-api-fetch/src/index.ts), [agency matching](apps/pt-cimts-api-fetch/src/match-agency.ts) uses the service day or scheduled time window. A trip ID can match more than one agency. Preserve distinct ambiguous and unmatched outcomes.
- The [stream](apps/pt-cimts-rawdb-stream/src/index.ts) converts RawDB inserts into simplified vehicle events in labDb and requests ride reprocessing. Compare the [sync path](apps/pt-cimts-rawdb-sync/src/index.ts) when mappings change. Preserve event identity and distinguish the event time from receipt time.
- For streaming clients, test reconnection, duplicate messages and cleanup on shutdown. Avoid logging driver or full location payloads.
- Run `npm test --workspace=modules/tracker/apps/pt-cimts-api-fetch` for agency matching. Use the affected operator’s fixtures for other integrations.
