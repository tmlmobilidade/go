/* * */

import { arrivalWebhookCredentials, canAccessArrivalPattern } from '@tmlmobilidade/go-hub-pckg-utils';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { deliverWebhookBatch } from '@tmlmobilidade/go-providers-webhooks';
import { ArrivalEventSchema } from '@tmlmobilidade/go-types-hub';

/* * */

/** Delivery always rechecks the current service account and its agency permissions. */
export async function deliverArrivals(): Promise<void> {
	const collection = await goDb.hub.arrivalDeliveries.getCollection();
	await deliverWebhookBatch(collection, async (delivery) => {
		const event = ArrivalEventSchema.safeParse(delivery.event);
		if (!event.success) return false;
		const account = await arrivalWebhookCredentials.getServiceAccount(delivery.service_account_id);
		return canAccessArrivalPattern(account, 'read', event.data.data.pattern_id);
	});
}
