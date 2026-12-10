/* * */

import { z } from 'zod';

import { ExtractionBaseCreateSchema } from '../../../../shared/base-create.js';
import { OperationVehiclesV1ExtractionPropertiesSchema } from './properties.js';
import { OperationVehiclesV1ExtractionVersionSchema } from './version.js';

/* * */

export const OperationVehiclesV1ExtractionCreateSchema = ExtractionBaseCreateSchema.extend({
	properties: OperationVehiclesV1ExtractionPropertiesSchema,
	version: OperationVehiclesV1ExtractionVersionSchema,
});

export type OperationVehiclesV1ExtractionCreate = z.infer<typeof OperationVehiclesV1ExtractionCreateSchema>;
