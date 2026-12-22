/* * */

import { type Db } from '@tmlmobilidade/go-clients-mongo';
import { type ArrivalSubscription, ArrivalSubscriptionSchema, type UpdateArrivalSubscriptionDto, UpdateArrivalSubscriptionSchema } from '@tmlmobilidade/go-types-hub';
import { UnixMillisecondsSchema } from '@tmlmobilidade/go-types-shared';

import { createGoDbCollection } from '../../factory/create-godb-collection.js';

/* * */

/**
 * Manages arrival subscriptions and reserves one HTTP attempt per UTC day.
 */
export function createArrivalSubscriptionsCollection(database: Db) {
	//

	const collectionName = 'arrival-subscriptions';
	const collection = database.collection<ArrivalSubscription>(collectionName);
	const base = createGoDbCollection<ArrivalSubscription>({ collectionName, database, indexDescription: null, schema: ArrivalSubscriptionSchema });

	return {
		...base,

		/** Updates only writable fields, preserving concurrent daily reservations. */
		async updateSubscription(id: string, fields: UpdateArrivalSubscriptionDto): Promise<ArrivalSubscription | null> {
			//

			const validatedFields = UpdateArrivalSubscriptionSchema.parse(fields);

			const updated = await collection.findOneAndUpdate({ _id: id }, {
				$set: { ...validatedFields, updated_at: UnixMillisecondsSchema.parse(Date.now()) },
			}, { includeResultMetadata: false, returnDocument: 'after' });

			return updated ? ArrivalSubscriptionSchema.parse(updated) : null;

			//
		},

		/** Reserves today's attempt before sending. Failed or interrupted attempts are not retried. */
		async claimDailyNotification(subscription: ArrivalSubscription, now = Date.now()): Promise<ArrivalSubscription | null> {
			//

			const timestamp = UnixMillisecondsSchema.parse(now);
			const startOfDay = UnixMillisecondsSchema.parse(Math.floor(timestamp / 86_400_000) * 86_400_000);

			//
			// Check the subscription version and daily limit in the same write.
			// A concurrent edit or another worker's claim invalidates this match.

			const claimed = await collection.findOneAndUpdate({
				_id: subscription._id,
				$or: [{ last_triggered_at: null }, { last_triggered_at: { $lt: startOfDay } }],
				callback_url: subscription.callback_url,
				status: 'active',
				updated_at: subscription.updated_at,
			}, {
				$set: { last_triggered_at: timestamp, updated_at: timestamp },
			}, { includeResultMetadata: false, returnDocument: 'after', writeConcern: { w: 'majority' } });

			return claimed ? ArrivalSubscriptionSchema.parse(claimed) : null;

			//
		},
	};

	//
}
