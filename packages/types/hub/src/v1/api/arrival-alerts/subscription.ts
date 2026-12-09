/* * */

import { z } from 'zod';

/* * */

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

export type ArrivalSubscription = z.infer<typeof ArrivalSubscriptionSchema>;
