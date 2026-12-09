/* * */

import { z } from 'zod';

import { QualifiedArrivalPatternIdSchema } from './subscription.js';

/* * */

export const WebhookUrlSchema = z.url({ protocol: /^https$/ }).refine((value) => {
	const url = new URL(value);
	return !url.username && !url.password && !url.hash && !url.port;
}, 'Use an HTTPS URL on the default port without credentials or a fragment');

/**
 * Fields accepted when registering a webhook destination.
 */
export const CreateArrivalWebhookDestinationSchema = z.strictObject({
	pattern_id: QualifiedArrivalPatternIdSchema,
	url: WebhookUrlSchema,
});

/**
 * Stored webhook destination and its signing credentials.
 */
export const ArrivalWebhookDestinationSchema = CreateArrivalWebhookDestinationSchema.partial({ pattern_id: true }).extend({
	_id: z.uuid(),
	client_id: z.string(),
	created_at: z.number().int(),
	signing_secret: z.string(),
});

export type ArrivalWebhookDestination = z.infer<typeof ArrivalWebhookDestinationSchema>;
