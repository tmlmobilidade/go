/* * */

import { z } from 'zod';

/* * */

export const InfrastructureStopsV1OutputRowSchema = z.object({
	flags: z.string(),
	legacy_ids: z.string(),
	line_code: z.string(),
	line_id: z.string(),
	line_name: z.string(),
	pattern_code: z.string(),
	pattern_headsign: z.string(),
	pattern_id: z.string(),
	route_code: z.string(),
	route_id: z.string(),
	route_name: z.string(),
	stop_code: z.string(),
	stop_id: z.string(),
	stop_lat: z.number(),
	stop_lon: z.number(),
	stop_name: z.string(),
});

export type InfrastructureStopsV1OutputRow = z.infer<typeof InfrastructureStopsV1OutputRowSchema>;
