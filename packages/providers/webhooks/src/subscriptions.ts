/* * */

import { type StoredWebhookSubscription, WebhookSubscriptionSchema } from '@tmlmobilidade/go-types-webhooks';
import { randomBytes, randomUUID } from 'node:crypto';

/* * */

/** Add private credentials when a module creates a subscription. */
export function createWebhookSubscription(serviceAccountId: string, webhookUrl: string) {
	return {
		...WebhookSubscriptionSchema.parse({
			_id: randomUUID(),
			created_at: Date.now(),
			service_account_id: serviceAccountId,
			state: 'active',
			webhook_url: webhookUrl,
		}),
		match_revision: 0,
		signing_secret: 'whsec_' + randomBytes(32).toString('base64'),
	};
}

/** Omit private storage fields from list, get and update responses. */
export function publicWebhookSubscription<T extends StoredWebhookSubscription>(subscription: T): Omit<T, 'match_revision' | 'signing_secret'> {
	const { match_revision: matchRevision, signing_secret: signingSecret, ...publicFields } = subscription;
	void matchRevision;
	void signingSecret;
	return publicFields;
}
