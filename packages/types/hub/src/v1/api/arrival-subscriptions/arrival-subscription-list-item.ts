import { z } from 'zod';

import { ArrivalSubscriptionSchema } from './arrival-subscription.js';

/** Subscription overview returned by the list endpoint. Fetch details for criteria. */
export const ArrivalSubscriptionListItemSchema = ArrivalSubscriptionSchema.pick({
	_id: true,
	callback_url: true,
	created_at: true,
	last_triggered_at: true,
	status: true,
	updated_at: true,
});

export type ArrivalSubscriptionListItem = z.infer<typeof ArrivalSubscriptionListItemSchema>;
