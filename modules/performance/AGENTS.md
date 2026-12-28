# Performance

Read [module behavior and storage](README.md) before changing dashboard metrics. Workers compute metrics with ClickHouse SQL. The API reconstructs compatible payloads from labDb. The presence of a legacy MongoDB collection does not establish the active read path.

- Trace the source SQL through [storage](packages/scripts/src/storage.ts), the API and the widget. Preserve filter keys, dimensions, numeric types, agency IDs and Lisbon versus UTC grouping.
- [Storage views](sql/schema.sql) use completed refreshes. Check failed generations, overlap, empty replacements and last-good results. Keep a consistent set of run IDs across one response.
- Distinguish passenger validations and successful banking taps from the ride examiner’s stored passenger counts. Test both sources when changing demand.
- Start with `node modules/performance/tests/verify-source-queries.mjs --static` and the relevant [verification cases](tests/README.md). Live verification and initialization can write to ClickHouse. Keep routine checks isolated.
