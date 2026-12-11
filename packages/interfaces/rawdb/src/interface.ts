/* * */

import { type MongoClient, MongoDatabaseClient } from '@tmlmobilidade/go-clients-mongo';
import { type PtCimtsAgencyId, type RawVehicleEventPtCimtsV1 } from '@tmlmobilidade/go-types-vehicle-events';
import { asyncSingletonProxy } from '@tmlmobilidade/go-utils-exec';

import { ApexDatabase } from './databases/apex.js';
import { CoreManagementCopyDatabase } from './databases/core-management.js';
import { VehicleEventsDatabase } from './databases/vehicle-events.js';
import { type MongoInterfaceTemplate } from './interface.template.js';

/* * */

class RawDBClass {
	//

	private static _instance: RawDBClass;

	public readonly apex: ApexDatabase;
	public readonly coreManagementCopy: CoreManagementCopyDatabase;
	public readonly vehicleEvents: VehicleEventsDatabase;

	private readonly mongoClient: MongoClient;

	private constructor(mongoClient: MongoClient) {
		this.mongoClient = mongoClient;
		this.apex = new ApexDatabase(this.mongoClient);
		this.vehicleEvents = new VehicleEventsDatabase(this.mongoClient);
		this.coreManagementCopy = new CoreManagementCopyDatabase(this.mongoClient);
	}

	/**
	 * Establishes a connection to the Mongo database and initializes the collection.
	 * @throws Error if required RAW_DB_* environment variables are missing or if the connection fails.
	 */
	public static async getInstance() {
		if (!RawDBClass._instance) {
			const mongoClient = await MongoDatabaseClient.getClient({ prefix: 'RAWDB', tunnelType: 'GO' });
			RawDBClass._instance = new RawDBClass(mongoClient);
		}
		return RawDBClass._instance;
	}
}

/* * */

export const rawDb = asyncSingletonProxy(RawDBClass);

export const ptCimtsVehicleEventCollections = {
	HTOAW: rawDb.vehicleEvents.ptCimtsHtoaw,
	PR6AC: rawDb.vehicleEvents.ptCimtsPr6ac,
	PS9A5: rawDb.vehicleEvents.ptCimtsPs9a5,
	REIHT: rawDb.vehicleEvents.ptCimtsReiht,
} satisfies Record<PtCimtsAgencyId, MongoInterfaceTemplate<RawVehicleEventPtCimtsV1, RawVehicleEventPtCimtsV1>>;
