/* * */

import { SchoolSchema } from '@tmlmobilidade/go-types-infrastructure';
import { z } from 'zod';

/* * */

export const SchoolsListItemSchema = SchoolSchema.pick({
	_id: true,
	grouping: true,
	latitude: true,
	longitude: true,
	municipality_id: true,
	municipality_name: true,
	name: true,
});

/**
 * A read model for the schools list item.
 * It is intended for use in the infrastructure module.
 */
export type SchoolsListItem = z.infer<typeof SchoolsListItemSchema>;
