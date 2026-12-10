/* * */

import { type ArrivalDelivery, type ArrivalWebhookDestination, WebhookUrlSchema } from '@tmlmobilidade/go-types-hub';
import ipaddr from 'ipaddr.js';
import { createHmac } from 'node:crypto';
import { lookup } from 'node:dns';
import { request } from 'node:https';
import { isIP } from 'node:net';

/* * */

export const WEBHOOK_TIMEOUT_MS = 5_000;

export interface WebhookRequest {
	body: string
	headers: Record<string, string>
	timeoutMs: number
	url: URL
}

type WebhookStatus = 'blocked' | number;
type DeliveryOutcome = { next_attempt_at: number, status: 'pending' } | { status: 'delivered' | 'expired' | 'failed' };

function isPublicAddress(value: string): boolean {
	const address = ipaddr.process(value);
	// IPv6 global unicast is allocated from 2000::/3. ipaddr also rejects special-purpose ranges inside it.
	return address.range() === 'unicast' && (address.kind() === 'ipv4' || /^[23]/.test(address.toNormalizedString()));
}

async function postWebhook(webhook: WebhookRequest): Promise<WebhookStatus> {
	const hostname = webhook.url.hostname.replace(/^\[|\]$/g, '');
	if (isIP(hostname) && !isPublicAddress(hostname)) return 'blocked';

	return await new Promise((resolve) => {
		let blocked = false;
		const outgoing = request(webhook.url, {
			agent: false,
			headers: webhook.headers,
			lookup: (host, options, callback) => {
				lookup(host, { all: true, family: options.family, hints: options.hints }, (error, records) => {
					if (error) return callback(error, '', 4);
					// Use the checked address for the actual TLS connection without a second DNS lookup.
					const targets = records.filter(record => isPublicAddress(record.address));
					if (targets.length && options.all) return callback(null, targets);
					if (targets.length) return callback(null, targets[0].address, targets[0].family);
					blocked = true;
					callback(new Error('Webhook has no public address'), '', 4);
				});
			},
			method: 'POST',
			signal: AbortSignal.timeout(webhook.timeoutMs),
		}, (response) => {
			resolve(response.statusCode ?? 0);
			response.destroy();
		});
		outgoing.once('error', () => resolve(blocked ? 'blocked' : 0));
		outgoing.end(webhook.body);
	});
}

/** Sign and attempt one webhook delivery, then determine its next state. */
export async function attemptArrivalDelivery(
	delivery: ArrivalDelivery,
	destination: ArrivalWebhookDestination | null,
	send: (request: WebhookRequest) => Promise<WebhookStatus> = postWebhook,
	clock: () => number = Date.now,
): Promise<DeliveryOutcome> {
	//
	// Check the destination and the remaining delivery window

	const now = clock();
	if (delivery.expires_at <= now) return { status: 'expired' };
	const webhookUrl = WebhookUrlSchema.safeParse(delivery.webhook_url ?? destination?.url);
	if (!destination || !webhookUrl.success) return { status: 'failed' };

	//
	// Sign the outgoing event

	const body = JSON.stringify({
		agency_id: delivery.agency_id,
		event_id: delivery._id,
		pattern_id: delivery.pattern_id,
		predicted_arrival: delivery.predicted_arrival,
		ride_id: delivery.ride_id,
		stop_id: delivery.stop_id,
		stop_sequence: delivery.stop_sequence,
		subscription_id: delivery.subscription_id,
		type: 'arrival.predicted',
	});
	const timestamp = Math.floor(now / 1_000).toString();
	const signature = createHmac('sha256', Buffer.from(destination.signing_secret, 'hex')).update(`${timestamp}.${body}`).digest('hex');

	//
	// Send the webhook and determine whether to retry

	const status = await send({
		body,
		headers: {
			'Content-Length': Buffer.byteLength(body).toString(),
			'Content-Type': 'application/json',
			'X-Go-Webhook-Signature': `sha256=${signature}`,
			'X-Go-Webhook-Timestamp': timestamp,
		},
		timeoutMs: Math.min(WEBHOOK_TIMEOUT_MS, delivery.expires_at - now),
		url: new URL(webhookUrl.data),
	});
	if (status !== 'blocked' && status >= 200 && status < 300) return { status: 'delivered' };
	if (status === 'blocked' || (status > 0 && status < 500 && status !== 408 && status !== 429)) return { status: 'failed' };

	const finishedAt = clock();
	if (delivery.expires_at <= finishedAt) return { status: 'expired' };
	const backoffMs = Math.min(30_000, 1_000 * 2 ** Math.max(0, (delivery.attempts ?? 1) - 1));
	return { next_attempt_at: Math.min(finishedAt + backoffMs, delivery.expires_at), status: 'pending' };
}
