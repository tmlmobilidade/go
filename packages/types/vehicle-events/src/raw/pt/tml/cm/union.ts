/* * */

import { z } from 'zod';

import { RawVehicleEventPtTmlCmAlsaSchema } from './alsa/union.js';
import { RawVehicleEventPtTmlCmRlSchema } from './rl/union.js';
import { RawVehicleEventPtTmlCmTstSchema } from './tst/union.js';
import { RawVehicleEventPtTmlCmVaSchema } from './va/union.js';

/* * */

export const RawVehicleEventPtTmlCmSchema = z.discriminatedUnion('version', [
	RawVehicleEventPtTmlCmAlsaSchema,
	RawVehicleEventPtTmlCmRlSchema,
	RawVehicleEventPtTmlCmTstSchema,
	RawVehicleEventPtTmlCmVaSchema,
]);

export type RawVehicleEventPtTmlCm = z.infer<typeof RawVehicleEventPtTmlCmSchema>;
