/* * */

import { GtfsTernarySchema } from '@tmlmobilidade/go-types-gtfs';
import { nullAsUndefined } from '@tmlmobilidade/go-types-shared';
import { z } from 'zod';

/* * */

export const GtfsHitouchTripsSchema = z.object({
	direction_id: z.union([z.string(), z.number()]).transform(String).pipe(z.enum(['0', '1'])),
	route_id: z.string(),
	service_id: z.string(),
	shape_id: z.string(),
	trip_headsign: z.string().default(''),
	trip_id: z.string(),
	wheelchair_accessible: nullAsUndefined(GtfsTernarySchema.default('0')),
});

export type GtfsHitouchTrips = z.output<typeof GtfsHitouchTripsSchema>;
