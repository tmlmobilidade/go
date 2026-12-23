/* * */

import { LatitudeSchema, LongitudeSchema } from '@tmlmobilidade/go-types-geo';
import { z } from 'zod';

/* * */

/**
 * The request body for updating the coordinates of a school.
 * Both points are always sent together, as the frontend edits them in the same form.
 */
export const SchoolsUpdateCoordinatesRequestSchema = z.object({
	/** Latitude of the school main entrance, or null if the school has none. */
	entrance_latitude: LatitudeSchema.nullable(),
	/** Longitude of the school main entrance, or null if the school has none. */
	entrance_longitude: LongitudeSchema.nullable(),
	/** Latitude of the school itself. The school location is resolved from this point. */
	latitude: LatitudeSchema,
	/** Longitude of the school itself. The school location is resolved from this point. */
	longitude: LongitudeSchema,
});

/**
 * The request body for updating the coordinates of a school.
 * It is intended for use in the infrastructure module.
 */
export type SchoolsUpdateCoordinatesRequest = z.infer<typeof SchoolsUpdateCoordinatesRequestSchema>;
