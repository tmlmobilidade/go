/* * */

import { z } from 'zod';

import { WebhookUrlSchema } from './webhook-destination.js';

/* * */

/**
 * Stored arrival event and its delivery state.
 */
export const ArrivalDeliverySchema = z.object({
	_id: z.string().regex(/^[0-9a-f]{64}$/),
	agency_id: z.string(),
	attempts: z.number().int().nonnegative().optional(),
	created_at: z.number().int(),
	destination_id: z.uuid(),
	expires_at: z.number().int(),
	gps_observed_at: z.number().int(),
	lease_id: z.uuid().optional(),
	lease_until: z.number().int().optional(),
	next_attempt_at: z.number().int(),
	pattern_id: z.string(),
	predicted_arrival: z.number().int(),
	prediction_refreshed_at: z.number().int(),
	ride_id: z.string(),
	status: z.enum(['delivered', 'expired', 'failed', 'pending']),
	stop_id: z.string(),
	stop_sequence: z.number().int(),
	subscription_id: z.uuid(),
	webhook_url: WebhookUrlSchema.optional(),
});

export type ArrivalDelivery = z.infer<typeof ArrivalDeliverySchema>;
