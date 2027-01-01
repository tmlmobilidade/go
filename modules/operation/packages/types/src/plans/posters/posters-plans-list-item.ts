/* * */

import { PlanSchema } from '@tmlmobilidade/go-types-operation';
import { TemporalStatusSchema } from '@tmlmobilidade/go-types-shared';
import { z } from 'zod';

/* * */

export const PostersPlansListItemSchema = PlanSchema
	.pick({
		_id: true,
		active_from: true,
		active_until: true,
		agency_id: true,
		summary: true,
	})
	.extend({
		agency_name: z.string(),
		agency_short_name: z.string().nullish(),
		temporal_status: TemporalStatusSchema,
	});

/**
 * A read model combining the canonical plan data with derived data.
 * It is intended for use in the extract posters plans module.
 */
export type PostersPlansListItem = z.infer<typeof PostersPlansListItemSchema>;
