import { z } from 'zod';

import { ArrivalSubscriptionSchema } from './arrival-subscription.js';

/** Partial update; data, when provided, replaces the complete criteria object. */
export const UpdateArrivalSubscriptionSchema = ArrivalSubscriptionSchema.pick({
	callback_url: true,
	data: true,
	status: true,
}).partial().strict().refine(value => Object.values(value).some(field => field !== undefined), 'At least one field must be provided');

export type UpdateArrivalSubscriptionDto = z.infer<typeof UpdateArrivalSubscriptionSchema>;
