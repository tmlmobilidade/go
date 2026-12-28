/* * */

import { SchoolSchema } from '@tmlmobilidade/go-types-infrastructure';
import { z } from 'zod';

/* * */

export const SchoolsUpdateRequestSchema = SchoolSchema.pick({
	cycles: true,
	stops: true,
});

/**
 * The request body for updating the editable fields of a school.
 * It is intended for use in the infrastructure module.
 */
export type SchoolsUpdateRequest = z.infer<typeof SchoolsUpdateRequestSchema>;
