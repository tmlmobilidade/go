/* * */

import { z } from 'zod';

/* * */

export const GtfsHitouchDayTypesExtSchema = z.object({
	day_type_id: z.string(),
	friday: z.string(),
	monday: z.string(),
	name: z.string(),
	saturday: z.string(),
	sequence_number: z.number(),
	sunday: z.string(),
	thursday: z.string(),
	tuesday: z.string(),
	wednesday: z.string(),
});

export type GtfsHitouchDayTypesExt = z.output<typeof GtfsHitouchDayTypesExtSchema>;
