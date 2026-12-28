/* * */

import { z } from 'zod';

/* * */

export const GtfsHitouchCalendarExtSchema = z.object({
	comment: z.string(),
	index: z.string(),
	service_id: z.string(),
});

export type GtfsHitouchCalendarExt = z.output<typeof GtfsHitouchCalendarExtSchema>;
