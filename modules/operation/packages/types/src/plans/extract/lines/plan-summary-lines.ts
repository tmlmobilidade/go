/* * */

import { z } from 'zod';

/* * */

export const PlanSummaryLinesSchema = z.object({
	routes: z.array(z.object({
		route_id: z.string(),
		route_long_name: z.string(),
		route_short_name: z.string(),
	})),
});

export type PlanSummaryLines = z.infer<typeof PlanSummaryLinesSchema>;
