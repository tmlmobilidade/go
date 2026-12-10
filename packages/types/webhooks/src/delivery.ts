/* * */

import { z } from 'zod';

import { type WebhookEvent, WebhookEventSchema } from './event.js';
import { WebhookSigningSecretSchema, WebhookUrlSchema } from './subscription.js';

/* * */

/** Durable event snapshot, callback and credentials survive subscription deletion. */
export const WebhookDeliverySchema = z.strictObject({
	_id: z.string().min(1),
	attempts: z.number().int().nonnegative().default(0),
	event: WebhookEventSchema,
	expires_at: z.number().int(),
	lease_id: z.uuid().optional(),
	lease_until: z.number().int().optional(),
	next_attempt_at: z.number().int(),
	service_account_id: z.string(),
	signing_secret: WebhookSigningSecretSchema,
	status: z.enum(['pending', 'delivered', 'expired', 'failed']),
	webhook_url: WebhookUrlSchema,
});

export type WebhookDelivery<TEvent extends WebhookEvent = WebhookEvent> =
	Omit<z.infer<typeof WebhookDeliverySchema>, 'event'> & { event: TEvent };
