/* * */

import { z } from 'zod';

/* * */

export const WebhookUrlSchema = z.url({ protocol: /^https$/ }).refine((value) => {
	const url = new URL(value);
	return !url.username && !url.password && !url.hash && !url.port;
}, 'Use an HTTPS URL on the default port without credentials or a fragment');

export const CreateArrivalWebhookDestinationSchema = z.strictObject({
	url: WebhookUrlSchema,
});

export const ArrivalWebhookDestinationSchema = CreateArrivalWebhookDestinationSchema.extend({
	_id: z.uuid(),
	client_id: z.string(),
	created_at: z.number().int(),
	signing_secret: z.string(),
});

export const ArrivalSubscriptionStateSchema = z.enum(['active', 'paused']);
export type ArrivalSubscriptionState = z.infer<typeof ArrivalSubscriptionStateSchema>;

const LocalTimeSchema = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);

export const CreateArrivalSubscriptionSchema = z.strictObject({
	agency_id: z.string().min(1),
	arrival_window: z.strictObject({
		end: LocalTimeSchema,
		start: LocalTimeSchema,
	}).refine(window => window.start < window.end, 'Start must be before end on the same local day'),
	destination_id: z.uuid(),
	lead_time_seconds: z.number().int().min(1).max(3600),
	pattern_id: z.string().min(1),
	stop_id: z.string().min(1),
	weekdays: z.array(z.number().int().min(1).max(7)).min(1).max(7)
		.refine(days => new Set(days).size === days.length, 'Weekdays must be distinct'),
});

export const ArrivalSubscriptionSchema = CreateArrivalSubscriptionSchema.extend({
	_id: z.uuid(),
	client_id: z.string(),
	created_at: z.number().int(),
	match_revision: z.number().int().optional(),
	state: ArrivalSubscriptionStateSchema,
	timezone: z.string(),
});

export const UpdateArrivalSubscriptionSchema = z.strictObject({
	state: ArrivalSubscriptionStateSchema,
});

export type ArrivalWebhookDestination = z.infer<typeof ArrivalWebhookDestinationSchema>;
export type ArrivalSubscription = z.infer<typeof ArrivalSubscriptionSchema>;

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
});

export type ArrivalDelivery = z.infer<typeof ArrivalDeliverySchema>;
