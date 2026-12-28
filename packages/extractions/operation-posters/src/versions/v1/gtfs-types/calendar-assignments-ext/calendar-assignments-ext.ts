/* * */

import { z } from 'zod';

/* * */

export const GtfsHitouchCalendarAssignmentsExtSchema = z.object({
	day_type_id: z.string(),
	service_id: z.string(),
});

export type GtfsHitouchCalendarAssignmentsExt = z.output<typeof GtfsHitouchCalendarAssignmentsExtSchema>;
