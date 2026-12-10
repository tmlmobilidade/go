/* * */

import { type MongoClient, MongoDatabaseClient } from '@tmlmobilidade/go-clients-mongo';
import { asyncSingletonProxy } from '@tmlmobilidade/go-utils-exec';

import { CoreDatabase } from './databases/core.js';
import { DatesDatabase } from './databases/dates.js';
import { HubDatabase } from './databases/hub.js';
import { InfrastructureDatabase } from './databases/infrastructure.js';
import { OfferDatabase } from './databases/offer.js';
import { OperationDatabase } from './databases/operation.js';
import { PerformanceDatabase } from './databases/performance.js';

/* * */

class GoDBClass {
	//

	private static _instance: GoDBClass;

	public readonly core: CoreDatabase;
	public readonly dates: DatesDatabase;
	public readonly hub: HubDatabase;
	public readonly infrastructure: InfrastructureDatabase;
	public readonly offer: OfferDatabase;
	public readonly operation: OperationDatabase;
	public readonly performance: PerformanceDatabase;

	private constructor(private readonly mongoClient: MongoClient) {
		this.core = new CoreDatabase(mongoClient);
		this.dates = new DatesDatabase(mongoClient);
		this.hub = new HubDatabase(mongoClient);
		this.infrastructure = new InfrastructureDatabase(mongoClient);
		this.offer = new OfferDatabase(mongoClient);
		this.operation = new OperationDatabase(mongoClient);
		this.performance = new PerformanceDatabase(mongoClient);
	}

	/**
	 * Establishes a connection to the Mongo database and initializes the collection.
	 * @param options Optional Mongo client connection options.
	 * @throws Error if the environment variable for the database URI is missing or if the connection fails.
	 */
	public static async getInstance() {
		if (!GoDBClass._instance) {
			const mongoClient = await MongoDatabaseClient.getClient({ prefix: 'GODB', tunnelType: 'GO' });
			GoDBClass._instance = new GoDBClass(mongoClient);
		}
		return GoDBClass._instance;
	}
}

/**
 * The singleton instance of the GoDB interface.
 * Use it to access the database collections.
 * @example
 * ```ts
 * const stopData = await goDb.core.stops.findOne({ _id: { $eq: '1234567890' } });
 * ```
 */
export const goDb = asyncSingletonProxy(GoDBClass);
