/* * */

import { TimezoneIdentifiedSchema } from '@tmlmobilidade/go-types-shared';
import { CreateWebhookSubscriptionSchema, StoredWebhookSubscriptionSchema, UpdateWebhookSubscriptionSchema, WebhookSubscriptionSchema } from '@tmlmobilidade/go-types-webhooks';
import { z } from 'zod';

/* * */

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
export const CreateArrivalSubscriptionSchema = CreateWebhookSubscriptionSchema.extend({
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
	weekdays: z.array(z.number().int().min(1).max(7)).min(1).max(7)
		.refine(days => new Set(days).size === days.length, 'Weekdays must be distinct'),
});

/**
 * Public arrival subscription fields.
 */
export const ArrivalSubscriptionSchema = WebhookSubscriptionSchema.extend({
	...CreateArrivalSubscriptionSchema.shape,
	timezone: TimezoneIdentifiedSchema,
});

export const StoredArrivalSubscriptionSchema = ArrivalSubscriptionSchema.extend({
	...StoredWebhookSubscriptionSchema.pick({ match_revision: true, signing_secret: true }).shape,
});

export const UpdateArrivalSubscriptionSchema = UpdateWebhookSubscriptionSchema;

export type ArrivalSubscription = z.infer<typeof ArrivalSubscriptionSchema>;
export type StoredArrivalSubscription = z.infer<typeof StoredArrivalSubscriptionSchema>;
