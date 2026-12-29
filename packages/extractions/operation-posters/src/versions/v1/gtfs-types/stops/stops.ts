/* * */

import { LatitudeSchema, LongitudeSchema } from '@tmlmobilidade/go-types-geo';
import { GtfsLocationTypeSchema, GtfsTernarySchema } from '@tmlmobilidade/go-types-gtfs';
import { z } from 'zod';

/* * */

export const GtfsHitouchStopsSchema = z.object({
	location_type: GtfsLocationTypeSchema.default('0'),
	parent_station: z.string().default(''),
	platform_code: z.string().default(''),
	stop_code: z.string(),
	stop_id: z.string(),
	stop_lat: LatitudeSchema,
	stop_lon: LongitudeSchema,
	stop_name: z.string(),
	wheelchair_boarding: GtfsTernarySchema.optional(),
});

export type GtfsHitouchStops = z.output<typeof GtfsHitouchStopsSchema>;
