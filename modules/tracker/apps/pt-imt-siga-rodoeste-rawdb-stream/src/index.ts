/* * */

import { labDb } from '@tmlmobilidade/go-interfaces-labdb';
import { rawDb } from '@tmlmobilidade/go-interfaces-rawdb';
import { setRidesAsWaiting } from '@tmlmobilidade/go-tracker-pckg-callback';
import { handleStreamRawVehicleEventIntoSimplifiedVehicleEvent } from '@tmlmobilidade/go-tracker-pckg-parsers';
import { type SimplifiedVehicleEvent } from '@tmlmobilidade/go-types-vehicle-events';
import { BatchWriter } from '@tmlmobilidade/go-utils-exec';
import { Logger, pushUptime } from '@tmlmobilidade/go-utils-telemetry';

/* * */

const writer = new BatchWriter<SimplifiedVehicleEvent>({
	batch_size: 1_000,
	batch_timeout: 250,
	idle_timeout: 250,
	insertFn: async (data) => {
		await labDb.operation.simplifiedVehicleEvents.insert('JSONEachRow', data);
	},
	title: `pt-imt-siga-rodoeste-rawdb-stream`,
});

/* * */

(async function init() {
	//

	void pushUptime('tracker', 'pt-imt-siga-rodoeste-rawdb-stream', { status: 'up' });

	//
	// Watch for changes to the rawVehicleEventsNew collection
	// and integrate those documents immediately.

	const collection = await rawDb.vehicleEvents.ptImtSigaRodoeste.getCollection();

	collection
		.watch([{ $match: { operationType: 'insert' } }])
		.on('change', async (change) => {
			//

			if (change.operationType !== 'insert' || !change.fullDocument) {
				Logger.error({ message: `[pt-imt-siga-rodoeste-rawdb-stream] WARNING: unexpected changeStream document: operationType="${change.operationType}"` });
				return;
			}

			// Skip documents before 2026-07-15
			if (change.fullDocument.created_at < 1784084400000) return;

			try {
				await handleStreamRawVehicleEventIntoSimplifiedVehicleEvent({
					batchWriter: writer,
					databaseOperation: change,
					flushCallback: setRidesAsWaiting,
					uptimeApp: 'pt-imt-siga-rodoeste-rawdb-stream',
				});
			} catch (err) {
				void pushUptime('tracker', 'pt-imt-siga-rodoeste-rawdb-stream', { msg: 'stream failed', status: 'down' });
				Logger.error({ error: err, message: '[pt-imt-siga-rodoeste-rawdb-stream] change handler failed' });
			}
		});
})();
