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
	title: 'pt-cimbal-aba-rawdb-stream',
});

/* * */

void pushUptime('tracker', 'pt-cimbal-aba-rawdb-stream', { status: 'up' });

const collection = await rawDb.vehicleEvents.ptCimbal.getCollection();
const stream = collection.watch([{ $match: { operationType: 'insert' } }]);

for await (const change of stream) {
	if (change.operationType !== 'insert') continue;

	try {
		await handleStreamRawVehicleEventIntoSimplifiedVehicleEvent({
			batchWriter: writer,
			databaseOperation: change,
			flushCallback: setRidesAsWaiting,
			uptimeApp: 'pt-cimbal-aba-rawdb-stream',
		});
	}
	catch (err) {
		void pushUptime('tracker', 'pt-cimbal-aba-rawdb-stream', { msg: 'stream failed', status: 'down' });
		Logger.error({ error: err, message: '[pt-cimbal-aba-rawdb-stream] change handler failed' });
	}
}

throw new Error(`Change stream closed for ${collection.collectionName}.`);
