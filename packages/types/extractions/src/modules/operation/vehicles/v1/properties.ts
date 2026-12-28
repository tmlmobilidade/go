/* * */

import { z } from 'zod';

/* * */

export const OperationVehiclesV1ExtractionPropertiesSchema = z.object({
	agency_ids: z.array(z.string().min(1)).min(1),
	vehicle_codes: z.array(z.string().min(1)).min(1),
});

export type OperationVehiclesV1ExtractionProperties = z.infer<typeof OperationVehiclesV1ExtractionPropertiesSchema>;
