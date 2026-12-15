/* * */

import { LatitudeSchema, LongitudeSchema } from '@tmlmobilidade/go-types-geo';
import { z } from 'zod';

/* * */

export const StopPositionSchema = z.object({
	latitude: z.preprocess(value => typeof value === 'number' ? value : Number.NaN, LatitudeSchema),
	longitude: z.preprocess(value => typeof value === 'number' ? value : Number.NaN, LongitudeSchema),
	osm_stop_position_id: z.number().int().positive().optional(),
	source: z.enum(['manual', 'osm']),
});
