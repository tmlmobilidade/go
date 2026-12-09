/* * */

import { type MongoClient } from '@tmlmobilidade/go-clients-mongo';
import { type ArrivalSubscription, ArrivalSubscriptionSchema, type ArrivalWebhookDestination, ArrivalWebhookDestinationSchema } from '@tmlmobilidade/go-types-hub';

import { createGoDbCollection } from '../factory/create-godb-collection.js';
import { type GoDbCollection } from '../factory/types/godb-collection.type.js';

/* * */

export class HubDatabase {
	//

	public readonly arrivalSubscriptions: GoDbCollection<ArrivalSubscription>;
	public readonly arrivalWebhookDestinations: GoDbCollection<ArrivalWebhookDestination>;

	public constructor(client: MongoClient) {
		const database = client.db('hub');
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
}
