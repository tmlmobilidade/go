/* * */

import { getEarliestDate } from '@tmlmobilidade/go-consts-configs';
import { labDb } from '@tmlmobilidade/go-interfaces-labdb';
import { rawDb } from '@tmlmobilidade/go-interfaces-rawdb';
import { setRidesAsWaiting } from '@tmlmobilidade/go-tracker-pckg-callback';
import { handleSyncRawVehicleEventsIntoSimplifiedVehicleEvents } from '@tmlmobilidade/go-tracker-pckg-parsers';
import { type SimplifiedVehicleEvent } from '@tmlmobilidade/go-types-vehicle-events';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { BatchWriter, performInTimeChunks, type PerformInTimeChunksItem, runOnInterval } from '@tmlmobilidade/go-utils-exec';
import { Logger, Timer, pushUptime } from '@tmlmobilidade/go-utils-telemetry';

/* * */

const collection = rawDb.vehicleEvents.ptCimbal;

const writer = new BatchWriter<SimplifiedVehicleEvent>({
	batch_size: 10_000,
	insertFn: async (data) => {
		await labDb.operation.simplifiedVehicleEvents.insert('JSONEachRow', data);
	},
	title: 'pt-cimbal-aba-rawdb-sync',
});

/* * */

const syncChunk = (timeChunk: PerformInTimeChunksItem) => handleSyncRawVehicleEventsIntoSimplifiedVehicleEvents({
	batchWriter: writer,
	configItem: { agency_id: 'UMJRB', collection },
	flushCallback: setRidesAsWaiting,
	timeChunk,
});

/* * */

async function main() {
	try {
		void pushUptime('tracker', 'pt-cimbal-aba-rawdb-sync', { status: 'up' });
		const timer = new Timer();
		const endDate = Dates.now('utc').minus({ minutes: 10 }).unix_milliseconds;

		const firstEvent = await collection.findOne({ created_at: { $gte: getEarliestDate().unix_milliseconds, $lt: endDate } }, {
			projection: { created_at: 1 },
			sort: { created_at: 1 },
		});

		if (!firstEvent) {
			void pushUptime('tracker', 'pt-cimbal-aba-rawdb-sync', { status: 'up' });
			return;
		}

		await performInTimeChunks({
			endDate,
			intervalHrs: 2,
			onChunk: async (chunk) => {
				try {
					await syncChunk(chunk);
				} catch (error) {
					if (!(error instanceof Error) || !/distinct.*too big/i.test(error.message)) throw error;

					await performInTimeChunks({
						endDate: chunk.end,
						intervalHrs: 10 / 60,
						onChunk: syncChunk,
						order: 'desc',
						startDate: chunk.start,
					});
				}
			},
			order: 'desc',
			startDate: firstEvent.created_at,
		});

		Logger.info({ message: `CIMBAL recovery sync completed in ${timer.get()}.` });

		void pushUptime('tracker', 'pt-cimbal-aba-rawdb-sync', { status: 'up' });

	} catch (err) {
		void pushUptime('tracker', 'pt-cimbal-aba-rawdb-sync', { msg: 'sync failed', status: 'down' });
		Logger.critical({ error: err, message: 'An error occurred. Halting execution.' });
	}
}

/* * */

await runOnInterval(main, { intervalMs: '30m', throwOnError: false });
