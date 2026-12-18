/* * */

import { SchoolCycleSchema } from '@tmlmobilidade/go-types-infrastructure';
import { z } from 'zod';

/* * */

export const SchoolsListFiltersSchema = z.object({

	cycles: z
		.array(SchoolCycleSchema)
		.default([]),

	groupings: z
		.array(z.string())
		.default([]),

	municipality_ids: z
		.array(z.string())
		.default([]),

});

/**
 * The filters schema for getting schools.
 * It is intended for use in the infrastructure module.
 */
export type SchoolsListFilters = z.infer<typeof SchoolsListFiltersSchema>;
