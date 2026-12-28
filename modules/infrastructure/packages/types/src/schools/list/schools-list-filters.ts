/* * */

import { SchoolCycleSchema } from '@tmlmobilidade/go-types-infrastructure';
import { z } from 'zod';

/* * */

export const SchoolsListFiltersSchema = z.object({

	/** Education cycles; a school matches if it offers any of them. */
	cycles: z
		.array(SchoolCycleSchema)
		.optional(),

	/** School grouping names, matched exactly. */
	groupings: z
		.array(z.string())
		.optional(),

	/** OSM ids of the secondary administrative division (the municipality in Portugal), as strings. */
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
