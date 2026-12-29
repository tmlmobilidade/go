/* * */

import { LatitudeSchema, LongitudeSchema } from '@tmlmobilidade/go-types-geo';
import { NonNegativeFloatSchema } from '@tmlmobilidade/go-types-shared';
import { z } from 'zod';

/* * */

export const GtfsHitouchShapesSchema = z.object({
	shape_dist_traveled: NonNegativeFloatSchema,
	shape_id: z.string(),
	shape_pt_lat: LatitudeSchema,
	shape_pt_lon: LongitudeSchema,
	shape_pt_sequence: NonNegativeFloatSchema,
});

export type GtfsHitouchShapes = z.output<typeof GtfsHitouchShapesSchema>;
