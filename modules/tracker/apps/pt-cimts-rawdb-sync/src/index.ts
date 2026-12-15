/* * */

import { getEarliestDate } from '@tmlmobilidade/go-consts-configs';
import { labDb } from '@tmlmobilidade/go-interfaces-labdb';
import { ptCimtsVehicleEventCollections } from '@tmlmobilidade/go-interfaces-rawdb';
import { setRidesAsWaiting } from '@tmlmobilidade/go-tracker-pckg-callback';
import { handleSyncRawVehicleEventsIntoSimplifiedVehicleEvents } from '@tmlmobilidade/go-tracker-pckg-parsers';
import { PtCimtsAgencyIdSchema, type SimplifiedVehicleEvent } from '@tmlmobilidade/go-types-vehicle-events';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { BatchWriter, performInTimeChunks, type PerformInTimeChunksItem, runOnInterval } from '@tmlmobilidade/go-utils-exec';
import { Logger, Timer, pushUptime } from '@tmlmobilidade/go-utils-telemetry';

/* * */

const writer = new BatchWriter<SimplifiedVehicleEvent>({
	batch_size: 10_000,
	insertFn: async (data) => {
		await labDb.operation.simplifiedVehicleEvents.insert('JSONEachRow', data);
	},
	title: 'pt-cimts-rawdb-sync',
});

/* * */

async function main() {
	//

	try {
		void pushUptime('tracker', 'pt-cimts-rawdb-sync', { status: 'up' });
		const timer = new Timer();

		//
		// Leave the most recent ten minutes for the live stream worker.

		const earliestDate = getEarliestDate().unix_milliseconds;
		const endDate = Dates.now('utc').minus({ minutes: 10 }).unix_milliseconds;

		//
		// Reconcile each RawDB collection against its agency in ClickHouse.

		for (const agencyId of PtCimtsAgencyIdSchema.options) {
			try {
				//

				//
				// Start at the first raw event within the recovery range.

				const collection = ptCimtsVehicleEventCollections[agencyId];

				const firstEvent = await collection.findOne({ created_at: { $gte: earliestDate, $lt: endDate } }, {
					projection: { created_at: 1 },
					sort: { created_at: 1 },
				});

				if (!firstEvent) continue;

				//
				// Process the newest chunks first and retry oversized distinct
				// queries in smaller chunks.

				const syncChunk = (timeChunk: PerformInTimeChunksItem) => handleSyncRawVehicleEventsIntoSimplifiedVehicleEvents({
					batchWriter: writer,
					configItem: { agency_id: agencyId, collection },
					flushCallback: setRidesAsWaiting,
					timeChunk,
				});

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

				//
			} catch (error) {
				Logger.error({ error, message: `Tâmega e Sousa recovery sync failed for ${agencyId}.` });
			}
		}

		Logger.info({ message: `Tâmega e Sousa recovery sync completed in ${timer.get()}.` });

		void pushUptime('tracker', 'pt-cimts-rawdb-sync', { status: 'up' });


		//
	} catch (err) {
		void pushUptime('tracker', 'pt-cimts-rawdb-sync', { msg: 'sync failed', status: 'down' });
		Logger.critical({ error: err, message: 'An error occurred. Halting execution.' });
	}
}

/* * */

await runOnInterval(main, { intervalMs: '30m' });
