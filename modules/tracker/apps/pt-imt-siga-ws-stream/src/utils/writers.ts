/* * */

import { rawDb } from '@tmlmobilidade/go-interfaces-rawdb';
import { type RawVehicleEventPtImtSigaCamV1, type RawVehicleEventPtImtSigaHfV1, type RawVehicleEventPtImtSigaRodoesteV1 } from '@tmlmobilidade/go-types-vehicle-events';
import { BatchWriter } from '@tmlmobilidade/go-utils-exec';

/* * */

export const imtSigaHfWriter = new BatchWriter<RawVehicleEventPtImtSigaHfV1>({
	batch_size: 500,
	batch_timeout: 500,
	idle_timeout: 500,
	insertFn: async (data) => {
		const writeOps = data.map(doc => ({
			updateOne: {
				filter: { _id: doc._id },
				update: { $set: doc },
				upsert: true,
			},
		}));
		await rawDb.vehicleEvents.ptImtSigaHf.bulkWrite(writeOps);
	},
	title: 'rawdb|pt-imt-siga-hf',
});

/* * */

export const imtSigaCamWriter = new BatchWriter<RawVehicleEventPtImtSigaCamV1>({
	batch_size: 500,
	batch_timeout: 500,
	idle_timeout: 500,
	insertFn: async (data) => {
		const writeOps = data.map(doc => ({
			updateOne: {
				filter: { _id: doc._id },
				update: { $set: doc },
				upsert: true,
			},
		}));
		await rawDb.vehicleEvents.ptImtSigaCam.bulkWrite(writeOps);
	},
	title: 'rawdb|pt-imt-siga-cam',
});

/* * */

export const imtSigaRodoesteWriter = new BatchWriter<RawVehicleEventPtImtSigaRodoesteV1>({
	batch_size: 500,
	batch_timeout: 500,
	idle_timeout: 500,
	insertFn: async (data) => {
		const writeOps = data.map(doc => ({
			updateOne: {
				filter: { _id: doc._id },
				update: { $set: doc },
				upsert: true,
			},
		}));
		await rawDb.vehicleEvents.ptImtSigaRodoeste.bulkWrite(writeOps);
	},
	title: 'rawdb|pt-imt-siga-rodoeste',
});
