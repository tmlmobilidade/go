/* * */

import { z } from 'zod';

/* * */

export const PlanSummarySchema = z.object({
	routes: z.array(z.object({
		route_id: z.string(),
		route_long_name: z.string(),
		route_short_name: z.string(),
	})).default([]),
	stops: z.array(z.object({
		stop_id: z.string(),
		stop_name: z.string(),
	})).default([]),
});

export type PlanSummary = z.infer<typeof PlanSummarySchema>;
