/* * */

import { z } from 'zod';

import { RawVehicleEventPtImtSigaHfV1Schema } from './v1.js';

/* * */

export const RawVehicleEventPtImtSigaHfSchema = z.discriminatedUnion('version', [
	RawVehicleEventPtImtSigaHfV1Schema,
]);

export type RawVehicleEventPtImtSigaHf = z.infer<typeof RawVehicleEventPtImtSigaHfSchema>;
