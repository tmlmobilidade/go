/* * */

import { type AnyBulkWriteOperation } from '@tmlmobilidade/go-clients-mongo';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type Stop } from '@tmlmobilidade/go-types-infrastructure';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { performInChunks } from '@tmlmobilidade/go-utils-exec';
import { Logger, Timer } from '@tmlmobilidade/go-utils-telemetry';

import { buildStopPositionIndex, matchStopPosition, type StopForMatching } from '../utils/match-stop-position.js';
import { readOsmTransitObjects, withOsmSnapshot } from '../utils/osm-extract.js';

/* * */

/**
 * Fills missing GO bus routing positions from a regional OpenStreetMap snapshot.
 * The passenger coordinates stay in place and are used to find the matching platform.
 */
export async function importStopPositionsTask(sourceUrl: string) {
	const timer = new Timer();
	Logger.title('Import bus stop positions from OpenStreetMap');

	await withOsmSnapshot(sourceUrl, importFromSnapshot);
	Logger.terminate(`Stop position import completed in ${timer.get()}`);
}

async function importFromSnapshot(pbfPath: string) {
	//
	// Build one index for all stops in this run.

	const index = await buildStopPositionIndex(readOsmTransitObjects(pbfPath));
	if (!index.platformCount) throw new Error('The OSM snapshot contains no bus platform nodes.');

	//
	// Read only the fields used for matching. A saved position or an explicit null
	// is a decision to preserve, so only stops with an absent field are eligible.

	const stopsCollection = await goDb.infrastructure.stops.getCollection();
	const matchingStops = stopsCollection.find<StopForMatching>(
		{
			is_deleted: { $ne: true },
			stop_position: { $exists: false },
		},
		{ projection: { _id: 1, latitude: 1, legacy_id: 1, legacy_ids: 1, longitude: 1, name: 1, short_name: 1 } },
	);
	const operations: AnyBulkWriteOperation<Stop>[] = [];
	const totals = { ambiguous: 0, proposed: 0, unmatched: 0, written: 0 };
	const updatedAt = Dates.now('utc').unix_milliseconds;

	for await (const stop of matchingStops) {
		const match = matchStopPosition(stop, index);
		totals[match.status]++;

		// Count unmatched stops in the summary and log ambiguous candidates for review.
		if (match.status === 'unmatched') continue;
		Logger.info(`${stop._id} ${JSON.stringify(match)}`);
		if (match.status !== 'proposed') continue;

		operations.push({
			updateOne: {
				// Recheck the fields used for matching in case the stop changed since it was read.
				filter: {
					_id: stop._id,
					is_deleted: { $ne: true },
					latitude: stop.latitude,
					legacy_id: stop.legacy_id ?? null,
					legacy_ids: { $eq: stop.legacy_ids ?? null },
					longitude: stop.longitude,
					name: stop.name ?? null,
					short_name: stop.short_name ?? null,
					stop_position: { $exists: false },
				},
				update: { $set: { stop_position: match.stopPosition, updated_at: updatedAt, updated_by: 'system' } },
			},
		});
	}

	//
	// Write in batches and count only updates that still satisfy their filters.

	await performInChunks(operations, async (chunk) => {
		const result = await stopsCollection.bulkWrite(chunk, { ordered: false });
		totals.written += result.modifiedCount;
	}, 500);

	Logger.info(`OSM stop positions: ${JSON.stringify({
		...totals,
		osmBusPlatformNodes: index.platformCount,
		skippedSinceRead: operations.length - totals.written,
	})}`);
}
