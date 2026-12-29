/* * */

import { LatitudeSchema, LongitudeSchema } from '@tmlmobilidade/go-types-geo';
import { GtfsLocationTypeSchema } from '@tmlmobilidade/go-types-gtfs';
import { z } from 'zod';

/* * */

export const GtfsHitouchStopsSchema = z.object({
	location_type: GtfsLocationTypeSchema.default('0'),
	stop_code: z.string(),
	stop_id: z.string(),
	stop_lat: LatitudeSchema,
	stop_lon: LongitudeSchema,
	stop_name: z.string(),
});

export type GtfsHitouchStops = z.output<typeof GtfsHitouchStopsSchema>;
