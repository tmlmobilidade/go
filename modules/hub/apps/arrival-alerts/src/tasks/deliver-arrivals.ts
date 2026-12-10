/* * */

import { arrivalWebhookCredentials, canAccessArrivalPattern } from '@tmlmobilidade/go-hub-pckg-utils';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { deliverWebhookBatch } from '@tmlmobilidade/go-providers-webhooks';

/* * */

/** Delivery always rechecks the current service account and its agency permissions. */
export async function deliverArrivals(): Promise<void> {
	const collection = await goDb.hub.arrivalDeliveries.getCollection();
	await deliverWebhookBatch(collection, async (delivery) => {
		const account = await arrivalWebhookCredentials.getServiceAccount(delivery.service_account_id);
		return canAccessArrivalPattern(account, 'read', delivery.event.data.pattern_id);
	});
}
