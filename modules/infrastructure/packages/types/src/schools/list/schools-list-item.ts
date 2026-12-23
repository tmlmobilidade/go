/* * */

import { SchoolSchema } from '@tmlmobilidade/go-types-infrastructure';
import { z } from 'zod';

/* * */

/**
 * The fields of a school returned by the list endpoint.
 * The list API projects only these fields from the database.
 */
export const SchoolsListItemSchema = SchoolSchema.pick({
	// Table columns and search
	_id: true,
	grouping: true,
	name: true,
	// Map of the schools list
	latitude: true,
	longitude: true,
	// Municipality column and location filter
	location: true,
});

/**
 * A read model for the schools list item.
 * It is intended for use in the infrastructure module.
 */
export type SchoolsListItem = z.infer<typeof SchoolsListItemSchema>;
