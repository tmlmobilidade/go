/* * */

import { z } from 'zod';

import { RawVehicleEventPtImtSigaCamV1Schema } from './v1.js';

/* * */

export const RawVehicleEventPtImtSigaCamSchema = z.discriminatedUnion('version', [
	RawVehicleEventPtImtSigaCamV1Schema,
]);

export type RawVehicleEventPtImtSigaCam = z.infer<typeof RawVehicleEventPtImtSigaCamSchema>;
