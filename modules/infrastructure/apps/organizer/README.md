# Infrastructure organizer

## OSM stop position import

The daily import reads a regional OSM PBF with Osmium and builds a spatial index once per run. It looks for OSM bus platform nodes within 35 m of each GO passenger pin. It prioritizes a matching GO stop ID or legacy ID, then a matching platform name. When neither matches, it considers a platform only if it is the sole candidate within 35 m and is within 5 m of the passenger pin. Both fallbacks exclude platforms with conflicting references when GO has legacy IDs.

The on-road point must belong to a mapped bus route pair or a single-platform, single-position stop area. It must be within 35 m of the platform and 50 m of the passenger pin. Conflicting matches and nearby bus positions without a confirmed pairing are reported for review.

The task writes proposed matches in batches, rechecking that each stop still lacks `stop_position` and that the inputs used for matching still agree. It preserves saved positions and explicit clears.

## Scheduled runs

The organizer runs its regular tasks on a five-minute interval. After their first run, it starts the OSM import on a separate interval that waits 24 hours after each import finishes. A pod restart starts both intervals again.

Set `OSM_PBF_URL` on the organizer to enable the daily import and writes.

The organizer image includes `osmium-tool`. Install it on your machine if you run the organizer directly.
