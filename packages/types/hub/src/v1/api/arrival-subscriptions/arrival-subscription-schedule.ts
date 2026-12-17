import { z } from 'zod';

/** Local wall-clock time in HH:mm format. */
export const ArrivalSubscriptionLocalTimeSchema = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);

/** Arrival windows must start and end on the same local day. */
export const ArrivalSubscriptionWindowSchema = z.strictObject({
	end: ArrivalSubscriptionLocalTimeSchema,
	start: ArrivalSubscriptionLocalTimeSchema,
}).refine(window => window.start < window.end, 'Start must be before end on the same local day');

export const ArrivalSubscriptionWeekdaysSchema = z.array(z.number().int().min(1).max(7)).min(1).max(7)
	.refine(days => new Set(days).size === days.length, 'Weekdays must be distinct');

export type ArrivalSubscriptionWindow = z.infer<typeof ArrivalSubscriptionWindowSchema>;
