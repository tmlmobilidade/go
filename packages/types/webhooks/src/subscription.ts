/* * */

import { z } from 'zod';

/* * */

export const WebhookUrlSchema = z.url({ protocol: /^https$/ }).refine((value) => {
	const url = new URL(value);
	return !url.username && !url.password && !url.hash && !url.port;
}, 'Use an HTTPS URL on the default port without credentials or a fragment');

export const WebhookSigningSecretSchema = z.string().regex(/^whsec_[A-Za-z0-9+/]{43}=$/);

export const WebhookSubscriptionStateSchema = z.enum(['active', 'paused']);

/** Common fields accepted by every webhook subscription endpoint. */
export const CreateWebhookSubscriptionSchema = z.strictObject({
	webhook_url: WebhookUrlSchema,
});

/** Public subscription fields. Signing secrets are returned only during creation. */
export const WebhookSubscriptionSchema = CreateWebhookSubscriptionSchema.extend({
	_id: z.uuid(),
	created_at: z.number().int(),
	service_account_id: z.string().min(1),
	state: WebhookSubscriptionStateSchema,
});

/** Private fields stored alongside each module's subscription rules. */
export const StoredWebhookSubscriptionSchema = WebhookSubscriptionSchema.extend({
	match_revision: z.number().int().nonnegative().default(0),
	signing_secret: WebhookSigningSecretSchema,
});

export const UpdateWebhookSubscriptionSchema = z.strictObject({
	state: WebhookSubscriptionStateSchema,
});

export type WebhookSubscription = z.infer<typeof WebhookSubscriptionSchema>;
export type StoredWebhookSubscription = z.infer<typeof StoredWebhookSubscriptionSchema>;
