# Apex

Apex ingests fare transactions, including passenger validations, banking taps, sales, refunds and inspections. GTFS validation belongs to Operation.

- Identify the source, transaction kind and version. Check [raw-stream dispatch](apps/raw-stream/src/index.ts), the corresponding parser in packages/parsers and the [shared types](../../packages/types/apex/src/index.ts). Preserve the distinction between transaction success and passenger classification.
- Compare [live validation handling](apps/raw-stream/src/tasks/validations.ts) with [historical sync](apps/raw-sync-validations/src/task.ts). Both write to labDb.simplifiedApex.validations. Keep version coverage and field mappings aligned. The stream requests ride reprocessing after a batch flush.
- For a backfill, check the inclusive start and exclusive end of each created_at window. Test adjacent windows, duplicate delivery and malformed inputs with synthetic fixtures. Keep payment and card data out of diagnostics.
- From the root, run `npx tsc --noEmit -p modules/apex/apps/raw-sync-validations` for that worker after building dependencies. Some Apex lint scripts auto-fix files. Avoid starting a live stream for a parser test.
