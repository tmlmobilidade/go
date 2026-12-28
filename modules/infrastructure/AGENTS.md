# Infrastructure

Infrastructure manages stop identities, names, locations, equipment and speech data. Start with [Stop](../../packages/types/infrastructure/src/stops/stop.ts) and [stop routes](apps/api/src/endpoints/stops/routes.ts).

- Keep stop identifiers as strings. Test leading zeroes, legacy IDs and references from Offer paths. Distinguish deletion from lifecycle status.
- Check the separate [name](apps/api/src/endpoints/stops/handlers/update-stop-name.ts) and [coordinate](apps/api/src/endpoints/stops/handlers/update-stop-coordinates.ts) operations. Preserve their permission checks and the distinction between display, short and TTS names.
- The [organizer](apps/organizer/src/index.ts) maintains IDs, locations and simplified copies. Its [labDb sync](apps/organizer/src/tasks/sync-labdb.ts) drops and recreates the simplified stops table. Verify transformations with fixtures instead of starting it against a shared database.
- Run `npm test --workspace=modules/infrastructure/helpers/import-gtfs-stops` for import fixtures and `npm run lint --workspace=modules/infrastructure/apps/api` for handler changes.
