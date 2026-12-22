/* * */

import { z } from 'zod';

import { RawVehicleEventPtTmlCmTstV1Schema } from './v1/v1.js';
import { RawVehicleEventPtTmlCmTstV2Schema } from './v2/v2.js';

/* * */

export const RawVehicleEventPtTmlCmTstSchema = z.discriminatedUnion('version', [
	RawVehicleEventPtTmlCmTstV1Schema,
	RawVehicleEventPtTmlCmTstV2Schema,
]);

export type RawVehicleEventPtTmlCmTst = z.infer<typeof RawVehicleEventPtTmlCmTstSchema>;
