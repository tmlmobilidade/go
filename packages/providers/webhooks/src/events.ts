/* * */

import { type ClientSession, type Collection, type MongoClient, withTransaction } from '@tmlmobilidade/go-clients-mongo';
import { type StoredWebhookSubscription, type WebhookDelivery, WebhookDeliverySchema, type WebhookEvent } from '@tmlmobilidade/go-types-webhooks';

/* * */

/** Capture an immutable event, deadline, callback and per-subscription secret. */
export function createWebhookDelivery(subscription: StoredWebhookSubscription, event: WebhookEvent, expiresAt: number): WebhookDelivery {
	if (event.subscription_id !== subscription._id) throw new Error('Webhook event belongs to another subscription');
	return WebhookDeliverySchema.parse({
		_id: event.id,
		event,
		expires_at: expiresAt,
		next_attempt_at: event.created_at,
		service_account_id: subscription.service_account_id,
		signing_secret: subscription.signing_secret,
		status: 'pending',
		webhook_url: subscription.webhook_url,
	});
}

/** Record events atomically with the module's active-subscription write. */
export async function recordWebhookDeliveries<TEvent extends WebhookEvent>(
	client: MongoClient,
	collection: Collection<WebhookDelivery<TEvent>>,
	deliveries: WebhookDelivery<TEvent>[],
	lockActiveSubscription: (session: ClientSession) => Promise<boolean>,
): Promise<number> {
	if (deliveries.some(delivery => delivery._id !== delivery.event.id)) throw new Error('Webhook delivery ID must equal its event ID');
	const uniqueDeliveries = [...new Map(deliveries.map(delivery => [delivery._id, delivery])).values()];
	return withTransaction(client, async (session) => {
		const existing = new Set(await collection.distinct('_id', { _id: { $in: uniqueDeliveries.map(delivery => delivery._id) } }, { session }));
		const missing = uniqueDeliveries.filter(delivery => !existing.has(delivery._id) && delivery.expires_at > Date.now());
		if (!missing.length || !await lockActiveSubscription(session)) return 0;
		// Validate the common contract while retaining each module's typed event fields.
		for (const delivery of missing) WebhookDeliverySchema.parse(delivery);
		const result = await collection.insertMany(missing, { session });
		return result.insertedCount;
	});
}
