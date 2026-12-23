/* * */

import { SchoolSchema } from '@tmlmobilidade/go-types-infrastructure';
import { z } from 'zod';

/* * */

export const SchoolsUpdateCoordinatesRequestSchema = z.object({
	coordinates: SchoolSchema.shape.coordinates.unwrap().unwrap(),
});

export type SchoolsUpdateCoordinatesRequest = z.infer<typeof SchoolsUpdateCoordinatesRequestSchema>;
