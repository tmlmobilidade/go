/* * */

import { z } from 'zod';

/* * */

export const OperationVehiclesV1ExtractionVersionValue = 'operation-vehicles-v1';

export const OperationVehiclesV1ExtractionVersionSchema = z.literal(OperationVehiclesV1ExtractionVersionValue);

export type OperationVehiclesV1ExtractionVersion = z.infer<typeof OperationVehiclesV1ExtractionVersionSchema>;
