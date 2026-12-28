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

/**
 * The request body for updating the coordinates of a school and of its main entrance.
 * It is intended for use in the infrastructure module.
 */
export type SchoolsUpdateCoordinatesRequest = z.infer<typeof SchoolsUpdateCoordinatesRequestSchema>;
