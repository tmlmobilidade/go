/* * */

import { type MongoClient } from '@tmlmobilidade/go-clients-mongo';
import { publicWebhookSubscription, recordWebhookDeliveries } from '@tmlmobilidade/go-providers-webhooks';
import { type ArrivalDelivery, ArrivalDeliverySchema, type StoredArrivalSubscription, StoredArrivalSubscriptionSchema } from '@tmlmobilidade/go-types-hub';

import { createGoDbCollection } from '../factory/create-godb-collection.js';
import { type GoDbCollection } from '../factory/types/godb-collection.type.js';

/* * */

export class HubDatabase {
	//

	public readonly arrivalDeliveries: GoDbCollection<ArrivalDelivery>;
	public readonly arrivalSubscriptions: GoDbCollection<StoredArrivalSubscription>;

	public constructor(private readonly client: MongoClient) {
		const database = client.db('hub');
		this.arrivalDeliveries = createGoDbCollection<ArrivalDelivery>({
			collectionName: 'arrival-deliveries',
			database,
			indexDescription: null,
			schema: ArrivalDeliverySchema,
		});
		this.arrivalSubscriptions = createGoDbCollection({
			collectionName: 'arrival-subscriptions',
			database,
			indexDescription: null,
			schema: StoredArrivalSubscriptionSchema,
		});
	}

	/** Change the state of a subscription owned by the authenticated service account. */
	public async setArrivalSubscriptionState(subscriptionId: string, serviceAccountId: string, state: 'active' | 'paused') {
		const collection = await this.arrivalSubscriptions.getCollection();
		const subscription = await collection.findOneAndUpdate(
			{ _id: subscriptionId, service_account_id: serviceAccountId },
			{ $set: { state } },
			{ returnDocument: 'after' },
		);
		return subscription ? publicWebhookSubscription(subscription) : null;
	}

	/** Recording writes the subscription so concurrent pause or deletion causes a retry. */
	public async recordArrivalDeliveries(subscriptionId: string, deliveries: ArrivalDelivery[]) {
		if (deliveries.some(delivery => delivery.event.subscription_id !== subscriptionId)) throw new Error('Mixed webhook subscriptions');
		const [subscriptions, collection] = await Promise.all([
			this.arrivalSubscriptions.getCollection(),
			this.arrivalDeliveries.getCollection(),
		]);
		return recordWebhookDeliveries(this.client, collection, deliveries.map(delivery => ArrivalDeliverySchema.parse(delivery)), async (session) => {
			const result = await subscriptions.updateOne(
				{ _id: subscriptionId, state: 'active' },
				{ $inc: { match_revision: 1 } },
				{ session },
			);
			return result.matchedCount === 1;
		});
	}
}
