/* * */

import { z } from 'zod';

import { RawVehicleEventPtImtSigaRodoesteV1Schema } from './v1.js';

/* * */

export const RawVehicleEventPtImtSigaRodoesteSchema = z.discriminatedUnion('version', [
	RawVehicleEventPtImtSigaRodoesteV1Schema,
]);

export type RawVehicleEventPtImtSigaRodoeste = z.infer<typeof RawVehicleEventPtImtSigaRodoesteSchema>;
