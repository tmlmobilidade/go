/* * */

import { z } from 'zod';

/* * */

export const WebhookUrlSchema = z.url({ protocol: /^https$/ }).refine((value) => {
	const url = new URL(value);
	return !url.username && !url.password && !url.hash && !url.port;
}, 'Use an HTTPS URL on the default port without credentials or a fragment');

/**
 * Stored webhook signing credentials and the URL used by older subscriptions.
 */
export const ArrivalWebhookDestinationSchema = z.strictObject({
	_id: z.uuid(),
	client_id: z.string(),
	created_at: z.number().int(),
	signing_secret: z.string(),
	url: WebhookUrlSchema.optional(),
});

export type ArrivalWebhookDestination = z.infer<typeof ArrivalWebhookDestinationSchema>;
