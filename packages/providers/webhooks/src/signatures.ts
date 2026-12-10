/* * */

import { WebhookSigningSecretSchema } from '@tmlmobilidade/go-types-webhooks';
import { createHmac, timingSafeEqual } from 'node:crypto';

/* * */

export interface WebhookHeaders {
	'webhook-id': string
	'webhook-signature': string
	'webhook-timestamp': string
}

/** Standard Webhooks v1 signs the event ID, attempt timestamp and raw body. */
export function signWebhook(id: string, body: string, secret: string, now = Date.now()): WebhookHeaders {
	WebhookSigningSecretSchema.parse(secret);
	if (!id || id.includes('.')) throw new Error('Invalid webhook event ID');
	const timestamp = Math.floor(now / 1_000).toString();
	const signature = createHmac('sha256', Buffer.from(secret.slice(6), 'base64'))
		.update(`${id}.${timestamp}.${body}`).digest('base64');
	return { 'webhook-id': id, 'webhook-signature': `v1,${signature}`, 'webhook-timestamp': timestamp };
}

/** Verify raw request bytes before parsing JSON. Reject stale or future attempts. */
export function verifyWebhook(
	body: string,
	headers: WebhookHeaders,
	secret: string,
	options: { now?: number, toleranceSeconds?: number } = {},
): boolean {
	const now = options.now ?? Date.now();
	const tolerance = options.toleranceSeconds ?? 300;
	const timestamp = headers['webhook-timestamp'];
	const id = headers['webhook-id'];
	const signatureHeader = headers['webhook-signature'];
	if (typeof timestamp !== 'string' || typeof id !== 'string' || typeof signatureHeader !== 'string') return false;
	if (!Number.isFinite(tolerance) || tolerance <= 0 || !/^\d+$/.test(timestamp)) return false;
	if (Math.abs(now / 1_000 - Number(timestamp)) > tolerance) return false;
	if (!WebhookSigningSecretSchema.safeParse(secret).success || !id || id.includes('.')) return false;
	const expected = createHmac('sha256', Buffer.from(secret.slice(6), 'base64'))
		.update(`${id}.${timestamp}.${body}`).digest();
	return signatureHeader.split(' ').some((entry) => {
		const [version, signature] = entry.split(',');
		if (version !== 'v1' || !signature) return false;
		const received = Buffer.from(signature, 'base64');
		return received.length === expected.length && timingSafeEqual(received, expected);
	});
}
