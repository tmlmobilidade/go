/* * */

import { z } from 'zod';

import { ExtractionBaseSchema } from '../../../../shared/base.js';
import { OperationVehiclesV1ExtractionCreateSchema } from './create.js';

/* * */

export const OperationVehiclesV1ExtractionSchema = ExtractionBaseSchema
	.merge(OperationVehiclesV1ExtractionCreateSchema);

export type OperationVehiclesV1Extraction = z.infer<typeof OperationVehiclesV1ExtractionSchema>;
