import { z } from 'zod';

/* * */

export const PlanStopsFiltersSchema = z.object({
	agency_ids: z.array(z.string()).min(1),
});

export type PlanStopsFilters = z.infer<typeof PlanStopsFiltersSchema>;
