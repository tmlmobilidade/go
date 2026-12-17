/* * */

import { type Db, type MongoClient } from '@tmlmobilidade/go-clients-mongo';
import { type ArrivalSubscription, ArrivalSubscriptionSchema } from '@tmlmobilidade/go-types-hub';

import { createGoDbCollection } from '../factory/create-godb-collection.js';
import { type GoDbCollection } from '../factory/types/godb-collection.type.js';

/* * */

export class HubDatabase {
	//

	public readonly arrivalSubscriptions: GoDbCollection<ArrivalSubscription>;

	private readonly database: Db;
	private readonly databaseName = 'hub';

	public constructor(instance: MongoClient) {
		// Create the database instance
		this.database = instance.db(this.databaseName);
		// Create collection interfaces
		this.arrivalSubscriptions = createGoDbCollection<ArrivalSubscription>({ collectionName: 'arrival-subscriptions', database: this.database, indexDescription: null, schema: ArrivalSubscriptionSchema });
	}
}
