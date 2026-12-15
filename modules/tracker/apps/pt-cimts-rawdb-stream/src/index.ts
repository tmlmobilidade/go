/* * */

import { type Collection } from '@tmlmobilidade/go-clients-mongo';
import { labDb } from '@tmlmobilidade/go-interfaces-labdb';
import { ptCimtsVehicleEventCollections } from '@tmlmobilidade/go-interfaces-rawdb';
import { setRidesAsWaiting } from '@tmlmobilidade/go-tracker-pckg-callback';
import { handleStreamRawVehicleEventIntoSimplifiedVehicleEvent } from '@tmlmobilidade/go-tracker-pckg-parsers';
import { type RawVehicleEventPtCimtsV1, type SimplifiedVehicleEvent } from '@tmlmobilidade/go-types-vehicle-events';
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
	title: 'pt-cimts-rawdb-stream',
});

/* * */

//
void pushUptime('tracker', 'pt-cimts-rawdb-stream', { status: 'up' });

//
// Connect to the four agency collections in RawDB.

const collections: Collection<RawVehicleEventPtCimtsV1>[] = [];

for (const source of Object.values(ptCimtsVehicleEventCollections)) {
	collections.push(await source.getCollection());
}

//
// Watch each agency's inserts and convert them into simplified
// vehicle events before marking the affected rides as waiting.

await Promise.all(collections.map(async (collection) => {
	//

	const stream = collection.watch([{ $match: { operationType: 'insert' } }]);

	for await (const change of stream) {
		if (change.operationType !== 'insert') continue;

		try {
			await handleStreamRawVehicleEventIntoSimplifiedVehicleEvent({
				batchWriter: writer,
				databaseOperation: change,
				flushCallback: setRidesAsWaiting,
				uptimeApp: 'pt-cimts-rawdb-stream',
			});
		}
		catch (err) {
			void pushUptime('tracker', 'pt-cimts-rawdb-stream', { msg: 'stream failed', status: 'down' });
			Logger.error({ error: err, message: '[pt-cimts-rawdb-stream] change handler failed' });
		}
	}

	//
	// Fail the worker if an agency's change stream closes.

	throw new Error(`Change stream closed for ${collection.collectionName}.`);

	//
}));
