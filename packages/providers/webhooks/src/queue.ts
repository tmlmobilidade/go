/* * */

import { type Collection } from '@tmlmobilidade/go-clients-mongo';
import { type WebhookDelivery, type WebhookEvent } from '@tmlmobilidade/go-types-webhooks';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';
import { randomUUID } from 'node:crypto';

import { attemptWebhookDelivery, WEBHOOK_TIMEOUT_MS } from './delivery.js';

/* * */

const CLAIM_MS = 30_000;
const SEND_CONCURRENCY = 4;
const BATCH_SIZE_PER_SENDER = 10;

export async function deliverWebhookBatch<TEvent extends WebhookEvent>(
	collection: Collection<WebhookDelivery<TEvent>>,
	canDeliver: (delivery: WebhookDelivery<TEvent>) => Promise<boolean>,
): Promise<void> {
	//
	// Expire pending deliveries whose leases have ended

	const expiryCheckAt = Date.now();
	const expired = await collection.updateMany({
		$or: [{ lease_until: { $exists: false } }, { lease_until: { $lte: expiryCheckAt } }],
		expires_at: { $lte: expiryCheckAt },
		status: 'pending',
	}, { $set: { status: 'expired' }, $unset: { lease_id: '', lease_until: '' } });
	if (expired.modifiedCount) Logger.info({ attributes: { count: expired.modifiedCount }, message: 'Webhook deliveries expired' });

	//
	// Claim and send a batch of due deliveries

	async function sendBatch() {
		for (let attempt = 0; attempt < BATCH_SIZE_PER_SENDER; attempt++) {
			const now = Date.now();
			const leaseId = randomUUID();
			const delivery = await collection.findOneAndUpdate({
				$or: [{ lease_until: { $exists: false } }, { lease_until: { $lte: now } }],
				expires_at: { $gt: now },
				next_attempt_at: { $lte: now },
				status: 'pending',
			}, {
				$inc: { attempts: 1 },
				$set: { lease_id: leaseId, lease_until: now + CLAIM_MS },
			}, {
				returnDocument: 'after',
				sort: { next_attempt_at: 1 },
			});
			if (!delivery) return;

			const authorized = await canDeliver(delivery);
			// Leave time for the five-second request to finish within the claim.
			if (Date.now() >= now + CLAIM_MS - WEBHOOK_TIMEOUT_MS) continue;

			const outcome = authorized ? await attemptWebhookDelivery(delivery) : { status: 'failed' as const };
			const result = await collection.updateOne(
				{ _id: delivery._id, lease_id: leaseId, status: 'pending' },
				{ $set: outcome, $unset: { lease_id: '', lease_until: '' } },
			);
			if (result.modifiedCount) {
				Logger.info({
					attributes: { attempt: delivery.attempts, event_id: delivery._id, outcome: outcome.status },
					message: 'Webhook attempt completed',
				});
			}
		}
	}

	// Wait for every lane even if one database operation fails so successive polls never overlap.
	const results = await Promise.allSettled(Array.from({ length: SEND_CONCURRENCY }, () => sendBatch()));
	for (const result of results) {
		if (result.status === 'rejected') Logger.error({ error: result.reason, message: 'Webhook delivery failed' });
	}
}
