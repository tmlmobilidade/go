---
name: go-database
description: Work on GO persistence and analytics through MongoDB goDb or ClickHouse labDb. Use for new collections, indexes, query parameters, data access methods and schema changes.
---

# GO database access

Follow the target app’s existing interface. `goDb` from `@tmlmobilidade/go-interfaces-godb` handles MongoDB documents. `labDb` from `@tmlmobilidade/go-interfaces-labdb` handles ClickHouse analytics. Confirm the owner before changing a raw ingestion table, cache or external system. Those may have separate interfaces.

## MongoDB

1. Start with the [entity schema](../go-types/SKILL.md). Mirror [CoreDatabase](../../../packages/interfaces/godb/src/databases/core.ts) for a readonly `GoDbCollection<T>` and its `createGoDbCollection` call. Match the persisted collection name, database, schema and index description. For a new database trace registration through [the singleton](../../../packages/interfaces/godb/src/interface.ts).
2. Check [factory methods](../../../packages/interfaces/godb/src/factory/create-godb-collection.ts) and their actual signatures. Use `goDb.<module>.<collection>` in callers. Keep driver-specific code behind the interface. In APIs, apply authorized resource filters before counting, paging or fetching documents.
3. Check how a write handles missing records and concurrent updates. [updateById](../../../packages/interfaces/godb/src/factory/methods/update-by-id.ts) reads the document, shallow-merges fields and validates before writing. It throws for a missing ID. For claims or counters, use an atomic condition and verify the result. Carry the session through related operations when using a transaction.
4. Base compound indexes on actual filters and sort order. Mirror the ordered tuple keys in [banners](../../../packages/interfaces/godb/src/indexes/core/banners.ts). Trace where indexes are applied and verify separately. Check existing duplicates before adding uniqueness.

## ClickHouse

- Inspect the [labDb interface](../../../packages/interfaces/labdb/src/interface.ts), its database initialization and the target table schema before connecting. Initialization can create databases or tables.
- Follow the module’s SQL file layout and `sqlPath` usage. Use `queryFromFile<T>` for a result set or the appropriate statement helper for a script. Bind values with typed placeholders such as `{agency_id:String}` and matching parameters. Select dynamic identifiers from trusted schema names.
- With `labDb.query`, supply the format once and consume the result. Check timestamp units, timezone, nullable values and numeric strings against the caller. A TypeScript row type alone does not validate returned data.
- For cleanup, compare [counted cleanup](../../../modules/hub/apps/eta/src/utils/run-counted-cleanup.ts). Verify the preview and mutation select the same rows. Distinguish scheduled mutations from completed deletions.

## Verify safely

Test scoped reads with two agencies sharing a resource ID, missing data and boundary dates. Use isolated fixtures for writes and migrations. Check repeat runs and query plans where relevant. Keep live migrations and destructive cleanup separate from routine code verification.
