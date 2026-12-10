/* * */

import { TimezoneIdentifiedSchema } from '@tmlmobilidade/go-types-shared';
import { z } from 'zod';

import { WebhookUrlSchema } from './webhook-destination.js';

/* * */

export const ArrivalSubscriptionStateSchema = z.enum(['active', 'paused']);
/**
 * Supported subscription lifecycle states.
 */
export type ArrivalSubscriptionState = z.infer<typeof ArrivalSubscriptionStateSchema>;

const LocalTimeSchema = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);

export const QualifiedArrivalPatternIdSchema = z.string().regex(/^\[[^[\]\s]+\]\S+$/);

const CreateArrivalSubscriptionTimeMeasureSchema = z.strictObject({
	type: z.literal('lead_time_seconds'),
	value: z.number().int().min(1).max(3600),
});

const CreateArrivalSubscriptionDistanceMeasureSchema = z.strictObject({
	type: z.literal('distance_meters'),
	value: z.number().int().min(1),
});

/**
 * Fields accepted when creating a subscription.
 */
export const CreateArrivalSubscriptionSchema = z.strictObject({
	arrival_window: z.strictObject({
		end: LocalTimeSchema,
		start: LocalTimeSchema,
	}).refine(window => window.start < window.end, 'Start must be before end on the same local day'),
	measure: z.union([
		CreateArrivalSubscriptionTimeMeasureSchema,
		CreateArrivalSubscriptionDistanceMeasureSchema,
	]),
	pattern_id: QualifiedArrivalPatternIdSchema,
	stop_id: z.string().min(1),
	webhook_url: WebhookUrlSchema,
	weekdays: z.array(z.number().int().min(1).max(7)).min(1).max(7)
		.refine(days => new Set(days).size === days.length, 'Weekdays must be distinct'),
});

/**
 * Subscription data shared by the Hub API and worker. Subscriptions created
 * before webhook URLs were accepted use their provisioned destination.
 */
export const ArrivalSubscriptionSchema = CreateArrivalSubscriptionSchema.partial({ webhook_url: true }).extend({
	_id: z.uuid(),
	client_id: z.string(),
	created_at: z.number().int(),
	match_revision: z.number().int().optional(),
	state: ArrivalSubscriptionStateSchema,
	timezone: TimezoneIdentifiedSchema,
});

/**
 * Fields accepted when pausing or resuming a subscription.
 */
export const UpdateArrivalSubscriptionSchema = z.strictObject({
	state: ArrivalSubscriptionStateSchema,
});

export type ArrivalSubscription = z.infer<typeof ArrivalSubscriptionSchema>;
