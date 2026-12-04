/* * */

import { StopSchema } from '@tmlmobilidade/go-types-infrastructure';
import { z } from 'zod';

/* * */

export const PatternsStopListItemSchema = StopSchema.pick({
	_id: true,
	flags: true,
	latitude: true,
	location: true,
	longitude: true,
	name: true,
});

export type PatternsStopListItem = z.infer<typeof PatternsStopListItemSchema>;
