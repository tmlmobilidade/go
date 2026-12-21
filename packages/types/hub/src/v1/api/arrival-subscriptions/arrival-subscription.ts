import { UnixMillisecondsSchema } from '@tmlmobilidade/go-types-shared';
import { z } from 'zod';

import { ArrivalSubscriptionCriteriaSchema } from './arrival-subscription-criteria.js';

/** A registered arrival subscription and its most recent daily reservation. */
export const ArrivalSubscriptionSchema = z.object({
	_id: z.string(),

	/** HTTP endpoint to which the delivery worker sends arrival notifications. */
	callback_url: z.url({ protocol: /^https?$/ }),
	created_at: UnixMillisecondsSchema,
	data: ArrivalSubscriptionCriteriaSchema,

	/** Reserves the UTC day's HTTP attempt, regardless of its outcome. */
	last_triggered_at: UnixMillisecondsSchema.nullable(),
	status: z.enum(['active', 'inactive']),
	updated_at: UnixMillisecondsSchema,
});

/** Registration input; identifiers and timestamps are assigned by the service. */
export const CreateArrivalSubscriptionSchema = ArrivalSubscriptionSchema.pick({
	callback_url: true,
	data: true,
}).strict();

export type ArrivalSubscription = z.infer<typeof ArrivalSubscriptionSchema>;
export type CreateArrivalSubscriptionDto = z.infer<typeof CreateArrivalSubscriptionSchema>;
