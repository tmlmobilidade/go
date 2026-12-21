/* * */

import { type Db, type MongoClient } from '@tmlmobilidade/go-clients-mongo';

import { createArrivalSubscriptionsCollection } from '../collections/hub/arrival-subscriptions.js';

/* * */

export class HubDatabase {
	//

	public readonly arrivalSubscriptions: ReturnType<typeof createArrivalSubscriptionsCollection>;

	private readonly database: Db;
	private readonly databaseName = 'hub';

	public constructor(instance: MongoClient) {
		// Create the database instance
		this.database = instance.db(this.databaseName);
		// Create collection interfaces
		this.arrivalSubscriptions = createArrivalSubscriptionsCollection(this.database);
	}
}
