# Trace GO data

These are separate paths through the system. Start at the first incorrect value and compare the stored form with the public response. Follow the [module guides](modules.md) for focused checks.

## From a schedule to an examined ride

1. **Validate a feed.** The [validation task](../../modules/operation/apps/gtfs-validator/src/tasks/process-validation.ts) resolves an attachment, calls the validator and records a summary and validity on the job. A successful job alone does not establish that a plan is active.
2. **Prepare the plan.** The [organizer](../../modules/operation/apps/organizer/src/tasks/plans/normalize-plans/normalize-plans.ts) checks hashes and publishes the normalized operation attachment. For stale output compare the plan hash, app state and attachment ID.
3. **Generate rides.** The [feeder](../../modules/operation/apps/rides-feeder/src/tasks/parse-plan.ts) reads the normalized schedule. Its [writers](../../modules/operation/apps/rides-feeder/src/utils/writers.ts) persist rides to goDb and labDb and hashed trips and shapes to labDb. Check the agency, plan, trip, service day and ride hash on both sides.
4. **Examine observations.** The [examiner](../../modules/operation/apps/rides-examiner/src/index.ts) requests ride IDs from the coordinator. It [fetches](../../modules/operation/apps/rides-examiner/src/utils/fetch-analysis-data.ts) schedule and observation data, augments the ride and stores [analysis results](../../modules/operation/apps/rides-examiner/src/utils/writers.ts). Late events can cause reprocessing.
5. **Review acceptance.** The [acceptor](../../modules/operation/apps/rides-acceptor/src/process.ts) reads rides and analyses from ClickHouse and maintains acceptance documents in goDb. Trace manual justifications before changing recalculation.

## Two inputs to the examiner

- **Tracker** — The [CIMTS fetcher](../../modules/tracker/apps/pt-cimts-api-fetch/src/index.ts) matches agencies and writes raw events. Its [stream](../../modules/tracker/apps/pt-cimts-rawdb-stream/src/index.ts) parses inserts into simplified vehicle events and schedules affected rides for another pass. Other operators can use different transports.
- **Apex** — [Raw validation processing](../../modules/apex/apps/raw-stream/src/tasks/validations.ts) selects a versioned parser, batches simplified rows into ClickHouse and triggers the ride callback on flush. Compare [sync windows](../../modules/apex/apps/raw-sync-validations/src/task.ts) when diagnosing historical gaps.

## Consumer paths

- **Performance** — [Workers](../../modules/performance/README.md) compute SQL metrics and publish completed ranges. The [reader](../../modules/performance/packages/scripts/src/read.ts) reconstructs API data from published rows. Trace whether a number comes from passenger transactions or an already computed ride value.
- **Hub** — [ETA publication](../../modules/hub/apps/publish-eta/src/tasks/simplified/publish-etas.ts) rebuilds agency caches from ClickHouse and merges configured feeds. The [stop endpoint](../../modules/hub/apps/api/src/endpoints/v1/eta/handlers/get-eta-by-stop-id.ts) reads across the organization’s agencies. Compare source freshness, publication and cache scope before changing the handler.
- **Core** — The [extraction worker](../../modules/core/apps/extractions-worker/src/index.ts) resolves a versioned task, uploads the result and stores its attachment ID. Check job status, retries and notification settings independently of file generation.
