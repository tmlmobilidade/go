/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type ArrivalWebhookDestination, CreateArrivalWebhookDestinationSchema } from '@tmlmobilidade/go-types-hub';
import { randomBytes, randomUUID } from 'node:crypto';

import { getArrivalAlertClient } from '../client-auth.js';

/* * */

/**
 * Register a webhook destination for a client and pattern.
 */
export async function createDestinationHandler(request: FastifyRequest, reply: FastifyReply<Omit<ArrivalWebhookDestination, 'client_id'>>) {
	//
	// Validate the request and check client access

	const client = getArrivalAlertClient(request);
	const body = CreateArrivalWebhookDestinationSchema.safeParse(request.body);
	if (!body.success) return sendErrorApiResponse(reply, { error: body.error.message, status_code: '400' });

	const patternId = body.data.pattern_id;
	const agencyId = patternId.slice(1, patternId.indexOf(']'));
	if (!client.agency_ids.includes(agencyId)) {
		return sendErrorApiResponse(reply, { error: 'Agency is not authorized for this client', status_code: '403' });
	}

	//
	// Check the approved webhook origin

	const url = new URL(body.data.url);
	if (!client.webhook_origins.includes(url.origin)) {
		return sendErrorApiResponse(reply, { error: 'Webhook origin is not approved for this client', status_code: '403' });
	}

	//
	// Create the destination and its signing secret

	const destination = {
		_id: randomUUID(),
		created_at: Date.now(),
		pattern_id: patternId,
		signing_secret: randomBytes(32).toString('hex'),
		url: url.href,
	};
	await goDb.hub.arrivalWebhookDestinations.insertOneUnsafe({ ...destination, client_id: client.client_id });
	return sendSuccessApiResponse(reply.header('cache-control', 'no-store'), destination, { status_code: '201' });
}
