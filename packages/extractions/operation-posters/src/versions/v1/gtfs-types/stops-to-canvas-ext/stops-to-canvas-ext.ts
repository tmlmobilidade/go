/* * */

import { z } from 'zod';

/* * */

export const GtfsHitouchStopsToCanvasExtSchema = z.object({
	canvas_profile: z.string(),
	direction_id: z.number(),
	stop_id: z.string(),
});

export type GtfsHitouchStopsToCanvasExt = z.output<typeof GtfsHitouchStopsToCanvasExtSchema>;
