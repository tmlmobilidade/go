/* * */

import { WebhookEventSchema } from '@tmlmobilidade/go-types-webhooks';
import { z } from 'zod';

/* * */

export const ArrivalEventSchema = WebhookEventSchema.extend({
	data: z.strictObject({
		agency_id: z.string(),
		gps_observed_at: z.number().int(),
		pattern_id: z.string(),
		predicted_arrival: z.number().int(),
		prediction_refreshed_at: z.number().int(),
		ride_id: z.string(),
		stop_id: z.string(),
		stop_sequence: z.number().int(),
	}),
	type: z.literal('arrival.predicted'),
});

export type ArrivalEvent = z.infer<typeof ArrivalEventSchema>;
