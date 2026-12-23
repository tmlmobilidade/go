# Offer

Offer owns editable network definitions, fares, zones, events and year periods. See [OfferDatabase](../../packages/interfaces/godb/src/databases/offer.ts). Published operating plans and rides belong to Operation.

- Follow the hierarchy from agency to line, route and [pattern](../../packages/types/offer/src/network/pattern.ts). Reference Infrastructure stop IDs. Preserve path item identities when a path visits a stop more than once.
- [Pattern updates](apps/api/src/endpoints/patterns/handlers/update-pattern.ts) authorize against stored parents. Ordinary edits cannot move a pattern to a different line or route. Validate the merged path and positional parameters together. Check simplified geometry when editing a shape.
- The [organizer](apps/organizer/src/index.ts) also populates stop zones and simplified shapes. Check whether a field is derived before adding a client input.
- For API changes run `npx tsc --noEmit -p modules/offer/apps/api` after building dependencies. Exercise parent changes, reordered stops and mismatched timing arrays in focused cases.
