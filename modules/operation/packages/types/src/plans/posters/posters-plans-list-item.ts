/* * */

import { PlanSchema } from '@tmlmobilidade/go-types-operation';
import { TemporalStatusSchema } from '@tmlmobilidade/go-types-shared';
import { z } from 'zod';

/* * */

export const PostersPlansListItemSchema = PlanSchema.extend({
	agency_short_name: z.string(),
	temporal_status: TemporalStatusSchema,
});

/**
 * A read model combining the canonical plan data with derived data.
 * It is intended for use in the extract posters plans module.
 */
export type PostersPlansListItem = z.infer<typeof PostersPlansListItemSchema>;
