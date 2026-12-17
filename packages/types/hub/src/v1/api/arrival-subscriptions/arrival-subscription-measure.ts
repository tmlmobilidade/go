import { z } from 'zod';

export const ArrivalSubscriptionLeadTimeMeasureSchema = z.strictObject({
	type: z.literal('lead_time_seconds'),
	value: z.number().int().min(1).max(3600),
});

export const ArrivalSubscriptionDistanceMeasureSchema = z.strictObject({
	type: z.literal('distance_meters'),
	value: z.number().int().min(1),
});

/** Threshold the arrival calculation uses to determine when to trigger a callback. */
export const ArrivalSubscriptionMeasureSchema = z.discriminatedUnion('type', [
	ArrivalSubscriptionLeadTimeMeasureSchema,
	ArrivalSubscriptionDistanceMeasureSchema,
]);

export type ArrivalSubscriptionMeasure = z.infer<typeof ArrivalSubscriptionMeasureSchema>;
