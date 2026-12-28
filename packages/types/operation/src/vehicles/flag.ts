/* * */

import { z } from 'zod';

/* * */

export const VehicleFlagSchema = z.object({
	agency_ids: z.array(z.string()).default([]),
	is_harmonized: z.boolean().default(false),
	vehicle_id: z.string(),
});

export type VehicleFlag = z.infer<typeof VehicleFlagSchema>;
