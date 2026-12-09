/* * */

import { type MongoClient, withTransaction } from '@tmlmobilidade/go-clients-mongo';
import { type ArrivalDelivery, ArrivalDeliverySchema, type ArrivalSubscription, ArrivalSubscriptionSchema, type ArrivalSubscriptionState, type ArrivalWebhookDestination, ArrivalWebhookDestinationSchema } from '@tmlmobilidade/go-types-hub';

import { createGoDbCollection } from '../factory/create-godb-collection.js';
import { type GoDbCollection } from '../factory/types/godb-collection.type.js';

/* * */

export class HubDatabase {
	//

	public readonly arrivalDeliveries: GoDbCollection<ArrivalDelivery>;
	public readonly arrivalSubscriptions: GoDbCollection<ArrivalSubscription>;
	public readonly arrivalWebhookDestinations: GoDbCollection<ArrivalWebhookDestination>;

	public constructor(private readonly client: MongoClient) {
		const database = client.db('hub');
		this.arrivalDeliveries = createGoDbCollection({
			collectionName: 'arrival-deliveries',
			database,
			indexDescription: null,
			schema: ArrivalDeliverySchema,
		});
		this.arrivalSubscriptions = createGoDbCollection({
			collectionName: 'arrival-subscriptions',
			database,
			indexDescription: null,
			schema: ArrivalSubscriptionSchema,
		});
		this.arrivalWebhookDestinations = createGoDbCollection({
			collectionName: 'arrival-webhook-destinations',
			database,
			indexDescription: null,
			schema: ArrivalWebhookDestinationSchema,
		});
	}

	/** Change the state of a subscription owned by the authenticated client. */
	public async setArrivalSubscriptionState(subscriptionId: string, clientId: string, state: ArrivalSubscriptionState): Promise<null | Omit<ArrivalSubscription, 'client_id' | 'match_revision'>> {
		const collection = await this.arrivalSubscriptions.getCollection();
		return await collection.findOneAndUpdate(
			{ _id: subscriptionId, client_id: clientId },
			{ $set: { state } },
			{ projection: { client_id: 0, match_revision: 0 }, returnDocument: 'after' },
		);
	}

	/** Atomically record new events while the subscription is still active. */
	public async recordArrivalDeliveries(subscriptionId: string, deliveries: ArrivalDelivery[]): Promise<number> {
		const [subscriptions, collection] = await Promise.all([
			this.arrivalSubscriptions.getCollection(),
			this.arrivalDeliveries.getCollection(),
		]);
		return await withTransaction(this.client, async (session) => {
			const existing = new Set(await collection.distinct('_id', { _id: { $in: deliveries.map(delivery => delivery._id) } }, { session }));
			const missing = deliveries.filter(delivery => !existing.has(delivery._id) && delivery.expires_at > Date.now());
			if (!missing.length) return 0;

			// Write the subscription so a concurrent pause or deletion conflicts with this transaction.
			const active = await subscriptions.updateOne({ _id: subscriptionId, state: 'active' }, { $inc: { match_revision: 1 } }, { session });
			if (!active.matchedCount) return 0;

			const result = await collection.insertMany(missing, { session });
			return result.insertedCount;
		});
	}
}
