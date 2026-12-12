/* * */

import { rawDb } from '@tmlmobilidade/go-interfaces-rawdb';
import { type RawVehicleEventPtImtSigaCamV1, type RawVehicleEventPtImtSigaHfV1, type RawVehicleEventPtImtSigaRodoesteV1 } from '@tmlmobilidade/go-types-vehicle-events';
import { BatchWriter } from '@tmlmobilidade/go-utils-exec';

/* * */

//

// Keep each operator's buffered writes isolated to its own collection.

export const camRawVehicleEventWriter = new BatchWriter<RawVehicleEventPtImtSigaCamV1>({
	batch_size: 500,
	batch_timeout: 500,
	idle_timeout: 500,
	insertFn: async (rawVehicleEvents) => {
		const bulkWriteOperations = rawVehicleEvents.map(rawVehicleEvent => ({
			updateOne: {
				filter: { _id: rawVehicleEvent._id },
				update: { $setOnInsert: rawVehicleEvent },
				upsert: true,
			},
		}));
		await rawDb.vehicleEvents.ptImtSigaCam.bulkWrite(bulkWriteOperations, { ordered: false });
	},
	title: 'rawdb|pt-imt-siga-cam',
});

/* * */

export const hfRawVehicleEventWriter = new BatchWriter<RawVehicleEventPtImtSigaHfV1>({
	batch_size: 500,
	batch_timeout: 500,
	idle_timeout: 500,
	insertFn: async (rawVehicleEvents) => {
		//

		// Upsert events without replacing an existing raw document.

		const bulkWriteOperations = rawVehicleEvents.map(rawVehicleEvent => ({
			updateOne: {
				filter: { _id: rawVehicleEvent._id },
				update: { $setOnInsert: rawVehicleEvent },
				upsert: true,
			},
		}));
		await rawDb.vehicleEvents.ptImtSigaHf.bulkWrite(bulkWriteOperations, { ordered: false });
	},
	title: 'rawdb|pt-imt-siga-hf',
});

/* * */

export const rodoesteRawVehicleEventWriter = new BatchWriter<RawVehicleEventPtImtSigaRodoesteV1>({
	batch_size: 500,
	batch_timeout: 500,
	idle_timeout: 500,
	insertFn: async (rawVehicleEvents) => {
		//

		// Upsert events without replacing an existing raw document.

		const bulkWriteOperations = rawVehicleEvents.map(rawVehicleEvent => ({
			updateOne: {
				filter: { _id: rawVehicleEvent._id },
				update: { $setOnInsert: rawVehicleEvent },
				upsert: true,
			},
		}));
		await rawDb.vehicleEvents.ptImtSigaRodoeste.bulkWrite(bulkWriteOperations, { ordered: false });
	},
	title: 'rawdb|pt-imt-siga-rodoeste',
});
