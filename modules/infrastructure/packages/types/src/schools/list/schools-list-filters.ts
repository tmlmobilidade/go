/* * */

import { SchoolCycleSchema } from '@tmlmobilidade/go-types-infrastructure';
import { z } from 'zod';

/* * */

export const SchoolsListFiltersSchema = z.object({

	cycles: z
		.array(SchoolCycleSchema)
		.optional(),

	groupings: z
		.array(z.string())
		.optional(),

	location_secondary_ids: z
		.array(z.string())
		.optional(),

});

/**
 * The filters schema for getting schools.
 * An omitted filter is not applied; a sent filter only matches its values, so an empty list matches nothing.
 * It is intended for use in the infrastructure module.
 */
export type SchoolsListFilters = z.infer<typeof SchoolsListFiltersSchema>;
