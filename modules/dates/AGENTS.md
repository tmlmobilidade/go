# Dates

Dates manages holidays and annotations in [goDb.dates](../../packages/interfaces/godb/src/databases/dates.ts). Offer’s year periods and GTFS service calendars follow separate contracts.

- Use [Holiday](../../packages/types/dates/src/holiday.ts) and [Annotation](../../packages/types/dates/src/annotation.ts) for the actual cardinality rules. Holidays require agencies and may have no dates. Annotations require dates and can have an empty agency list.
- Dates are [operational day integers](../../packages/types/shared/src/datetime/operational-date-int.ts). Preserve day identity across timezones. Test service-day rollover if converting from timestamps.
- For [holiday updates](apps/api/src/endpoints/holidays/handlers/update-holiday.ts), check every existing agency and every proposed replacement. Match UI capabilities to the handler and cover locked records.
- Run `npm test --workspace=modules/dates/apps/frontend` for permission regressions and `npx tsc --noEmit -p modules/dates/apps/api` for handler changes.
