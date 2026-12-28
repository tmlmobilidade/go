# GO domain glossary

Use the linked contracts for exact field names and optionality. The owner refers to the business area. Shared schemas can be used across modules.

## Network and schedule

| Concept | Meaning in GO | Owner |
| --- | --- | --- |
| [Agency](../../packages/types/core/src/agencies/agency.ts) | Identity with a code, timezone and operational settings. Check whether a caller expects its internal ID or code. | Core |
| [Organization](../../packages/types/core/src/organizations/organization.ts) | Groups agencies. The Hub API uses the organization’s agency IDs to scope results. | Core |
| [Stop](../../packages/types/infrastructure/src/stops/stop.ts) | Identified boarding location with names, coordinates and lifecycle. Equipment includes [facilities](../../packages/types/infrastructure/src/stops/facilities.ts) and shelter details. | Infrastructure |
| [Line](../../packages/types/offer/src/network/line.ts) | Agency-owned service with public code, name, mode and fare references. | Offer |
| [Route](../../packages/types/offer/src/network/route.ts) | A variant belonging to a line. Check the mapping when reading a GTFS route ID. | Offer |
| [Pattern](../../packages/types/offer/src/network/pattern.ts) | Directional variant of a route with path items referencing stops. A repeated stop can have distinct path item IDs. | Offer |
| [Shape](../../packages/types/gtfs/src/shapes/shapes.ts) | Geometry expressed as ordered points sharing a shape ID in GTFS. Offer also maintains editable geometry on patterns. | Offer and Operation |
| [Service calendar](../../packages/types/gtfs/src/calendar/calendar.ts) | A service ID connects a trip to active dates. Check [calendar exceptions](../../packages/types/gtfs/src/calendar-dates/calendar-dates.ts) alongside weekday ranges. | Operation and GTFS |
| [Trip](../../packages/types/gtfs/src/trips/trips.ts) | Schedule definition referring to route, service, direction and shape. [Stop times](../../packages/types/gtfs/src/stop-times/stop-times.ts) describe the ordered calls. | Operation and GTFS |
| [Operational date](../../packages/types/shared/src/datetime/operational-date-int.ts) | Service day represented as a yyyyMMdd integer. Early-morning events may belong to the preceding day. Use the applicable timezone and cutoff. | Shared |
| [Holiday](../../packages/types/dates/src/holiday.ts) and [annotation](../../packages/types/dates/src/annotation.ts) | Agency-scoped calendar records. An annotation can carry impact, locations and sources. | Dates |

## Operations and reporting

| Concept | Meaning in GO | Owner |
| --- | --- | --- |
| [Feed](../../packages/types/gtfs/src/feed-info/feed-info.ts) | GTFS dataset with publisher and coverage metadata. Check the actual feed version and extension schemas before parsing. | Shared GTFS |
| [Validation job](../../packages/types/gtfs-validator/src/clean/gtfs-validation.ts) | Processing a file for an agency. The job can complete with an invalid result. | Operation |
| [Rule](../../packages/types/gtfs-validator/src/rules/rule.ts) and [finding](../../packages/golang/gtfs-validator/src/types/finding.go) | A configured check and a diagnostic it emits. The Go finding stores zero-based input rows. | GTFS validator |
| [Plan](../../packages/types/operation/src/plans/plan.ts) | Agency-specific operating period, files, hash and per-app processing state. | Operation |
| [Ride](../../packages/types/operation/src/rides/ride.ts) | Dated occurrence of a trip under a plan, with scheduled and observed values. A trip ID alone cannot identify a ride. | Operation |
| [Vehicle](../../packages/types/operation/src/vehicles/vehicle.ts) and [vehicle event](../../packages/types/vehicle-events/src/simplified/simplified-vehicle-event.ts) | A fleet record and a timestamped observation of position or state. Distinguish event creation from receipt. | Operation and Tracker |
| [APEX validation](../../packages/types/apex/src/simplified/simplified-apex-validation.ts) | Ticketing event carrying success and passenger flags. Check [banking taps](../../packages/types/apex/src/simplified/simplified-apex-banking-taps.ts) separately for demand. | Apex |
| [Analysis](../../packages/types/operation/src/ride-analyses/ride-analysis-base.ts) and [acceptance](../../packages/types/operation/src/ride-acceptances/ride-acceptance.ts) | A graded check on a ride and the separate record used for review and justification. | Operation |
| [Alert](../../packages/types/operation/src/alerts/alert.ts) | Disruption information with affected references, cause and effect. Active and publication windows are distinct. | Operation |
| [Metric](../../modules/performance/packages/scripts/src/catalog.ts) | Dashboard measure produced by SQL for particular dimensions and refresh ranges. Check the catalog before changing aggregation. | Performance |
| [ETA](../../packages/types/hub/src/v1/api/eta/index.ts) | Estimated arrival information published for trips and stops and served within agency scope. | Hub |
