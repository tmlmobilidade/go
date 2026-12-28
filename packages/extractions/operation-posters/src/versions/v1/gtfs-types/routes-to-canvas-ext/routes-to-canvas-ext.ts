/* * */

import { z } from 'zod';

/* * */

export const GtfsHitouchRoutesToCanvasExtSchema = z.object({
	canvas_profile: z.string(),
	direction_id: z.number(),
	route_id: z.string(),
});

export type GtfsHitouchRoutesToCanvasExt = z.output<typeof GtfsHitouchRoutesToCanvasExtSchema>;
