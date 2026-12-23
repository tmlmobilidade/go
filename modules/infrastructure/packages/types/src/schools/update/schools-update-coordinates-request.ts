/* * */

import { LatitudeSchema, LongitudeSchema } from '@tmlmobilidade/go-types-geo';
import { z } from 'zod';

/* * */

export const SchoolsUpdateCoordinatesRequestSchema = z.object({
	entrance_latitude: LatitudeSchema.nullable(),
	entrance_longitude: LongitudeSchema.nullable(),
	latitude: LatitudeSchema,
	longitude: LongitudeSchema,
});

export type SchoolsUpdateCoordinatesRequest = z.infer<typeof SchoolsUpdateCoordinatesRequestSchema>;
