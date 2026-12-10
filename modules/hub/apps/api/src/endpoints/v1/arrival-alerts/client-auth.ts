/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { WebhookUrlSchema } from '@tmlmobilidade/go-types-hub';
import { createHash } from 'node:crypto';
import { z } from 'zod';

/* * */

const WebhookOriginSchema = WebhookUrlSchema.refine((value) => {
	const url = new URL(value);
	return url.pathname === '/' && !url.search;
}, 'Use an HTTPS origin without a path or query').transform(value => new URL(value).origin);

const ClientSchema = z.strictObject({
	agency_ids: z.array(z.string().min(1)).min(1),
	client_id: z.string().min(1),
	token_sha256: z.string().regex(/^[0-9a-f]{64}$/),
	// Older clients can use the origin of their provisioned webhook URL.
	webhook_origins: z.array(WebhookOriginSchema).min(1).optional(),
});

export function loadArrivalAlertClients(config: string) {
	const clients = ClientSchema.array().parse(JSON.parse(config));
	const byToken = new Map(clients.map(client => [client.token_sha256, client]));
	if (byToken.size !== clients.length) throw new Error('Duplicate arrival alert client credentials');
	return byToken;
}

type Client = z.infer<typeof ClientSchema>;

const authenticatedClients = new WeakMap<FastifyRequest, Client>();

export function authenticateArrivalAlertClient(clients: ReadonlyMap<string, Client>) {
	return async (request: FastifyRequest, reply: FastifyReply<unknown>) => {
		const token = /^Bearer ([^\s]+)$/i.exec(request.headers.authorization ?? '')?.[1];
		const client = token && clients.get(createHash('sha256').update(token).digest('hex'));
		if (!client) return sendErrorApiResponse(reply, { error: 'Invalid client credentials', status_code: '401' });
		authenticatedClients.set(request, client);
	};
}

export function getArrivalAlertClient(request: FastifyRequest) {
	const client = authenticatedClients.get(request);
	if (!client) throw new Error('Arrival alert client was not authenticated');
	return client;
}
