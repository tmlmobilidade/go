/* * */

import { rawDb } from '@tmlmobilidade/go-interfaces-rawdb';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { runOnInterval } from '@tmlmobilidade/go-utils-exec';
import { Logger, Timer } from '@tmlmobilidade/go-utils-telemetry';

import { parseFeedResponse } from './parse-feed.js';

/* * */

const { PT_CIMBAL_VEHICLE_EVENTS_URL } = process.env;

if (!PT_CIMBAL_VEHICLE_EVENTS_URL) throw new Error('Set PT_CIMBAL_VEHICLE_EVENTS_URL.');

const feedUrl = new URL(PT_CIMBAL_VEHICLE_EVENTS_URL);

/* * */

async function main() {
	const timer = new Timer();

	const response = await fetch(feedUrl, { signal: AbortSignal.timeout(10_000) });
	if (!response.ok) throw new Error(`CIMBAL feed request failed with HTTP ${response.status}.`);

	const { events, skipped } = await parseFeedResponse(response, Dates.now('utc').unix_milliseconds);

	const result = events.length
		? await rawDb.vehicleEvents.ptCimbal.bulkWrite(events.map(event => ({
			updateOne: {
				filter: { _id: event._id },
				update: { $setOnInsert: event },
				upsert: true,
			},
		})), { ordered: false })
		: null;

	Logger.info({ message: `CIMBAL saved ${result?.upsertedCount ?? 0} vehicle events in ${timer.get()}. Skipped ${skipped} feed entities.` });
}

/* * */

await runOnInterval(main, { intervalMs: '10s', throwOnError: false });
