# Operation

Operation owns plans, GTFS validation jobs, rides, acceptances, alerts, vehicles and SAMs. Check [the collections](../../packages/interfaces/godb/src/databases/operation.ts) and [the data flows](../../.agents/context/data-flow.md) before changing processing state.

- Keep [validation job completion](apps/gtfs-validator/src/tasks/process-validation.ts) separate from feed validity. For actual rule behavior follow [go-gtfs-validations](../../.agents/skills/go-gtfs-validations/SKILL.md) and check `bash scripts/generate-validator-rules.sh --check` from the root.
- [Normalization](apps/organizer/src/tasks/plans/normalize-plans/normalize-plans.ts) and [ride generation](apps/rides-feeder/src/tasks/parse-plan.ts) depend on plan attachments and hashes. Check agency, operational date and timezone. Preserve hashed trips and shapes when reconciling changed schedules.
- The [examiner](apps/rides-examiner/src/index.ts) fetches coordinator batches and writes analyses. The [acceptor](apps/rides-acceptor/src/process.ts) maintains acceptance state. Test replay, partial failure and already reviewed rides before changing status transitions.
- Run `npm run lint --workspace=modules/operation/apps/api` for handlers. For the [frontend](apps/frontend/AGENTS.md), check the relevant feature under its own permissions.
