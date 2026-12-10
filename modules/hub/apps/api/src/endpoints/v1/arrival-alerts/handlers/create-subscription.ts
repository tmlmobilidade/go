/* * */

import { readAgencyCache } from '@/utils/agency-cache.js';
import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type ArrivalSubscription, CreateArrivalSubscriptionSchema, type HubV1ApiPattern } from '@tmlmobilidade/go-types-hub';
import { randomUUID } from 'node:crypto';

import { getArrivalAlertClient } from '../client-auth.js';

/* * */

/**
 * Create a recurring arrival subscription for an authorized pattern and stop.
 */
export async function createSubscriptionHandler(request: FastifyRequest, reply: FastifyReply<Omit<ArrivalSubscription, 'client_id'>>) {
	//
	// Validate the request and check client access

	const client = getArrivalAlertClient(request);
	const body = CreateArrivalSubscriptionSchema.safeParse(request.body);
	if (!body.success) return sendErrorApiResponse(reply, { error: body.error.message, status_code: '400' });

	const { pattern_id: patternId, stop_id: stopId } = body.data;
	const agencyId = patternId.slice(1, patternId.indexOf(']'));
	if (!client.agency_ids.includes(agencyId)) {
		return sendErrorApiResponse(reply, { error: 'Agency is not authorized for this client', status_code: '403' });
	}

	//
	// Resolve the agency, webhook signing credentials and published pattern

	const [agency, destination, entries] = await Promise.all([
		goDb.core.agencies.findOne({ '_id': agencyId, 'open_data.services.eta_enabled': true }),
		goDb.hub.findArrivalWebhookDestination(client.client_id, patternId),
		readAgencyCache<HubV1ApiPattern[]>([agencyId], `network:patterns:${patternId}`),
	]);
	if (!agency) return sendErrorApiResponse(reply, { error: 'Agency has no native ETA service', status_code: '400' });
	if (!destination) return sendErrorApiResponse(reply, { error: 'No webhook signing credentials provisioned for this client', status_code: '404' });

	//
	// Limit the requested webhook URL to an origin approved for this client

	const webhookUrl = new URL(body.data.webhook_url);
	const previousOrigin = destination.url && URL.parse(destination.url)?.origin;
	const allowedOrigins = client.webhook_origins ?? [previousOrigin];
	if (!allowedOrigins.includes(webhookUrl.origin)) {
		return sendErrorApiResponse(reply, { error: 'Webhook origin is not approved for this client', status_code: '403' });
	}

	const servesStop = entries.some(entry => entry.data.some(pattern =>
		pattern._id === patternId && pattern.agency_id === agencyId && pattern.path.some(waypoint => waypoint.stop_id === stopId)));
	if (!servesStop) return sendErrorApiResponse(reply, { error: 'Pattern does not serve this stop in the selected agency', status_code: '400' });

	//
	// Save the subscription and its delivery destination

	const subscription = {
		...body.data,
		_id: randomUUID(),
		created_at: Date.now(),
		state: 'active' as const,
		timezone: agency.timezone,
		webhook_url: webhookUrl.href,
	};
	await goDb.hub.arrivalSubscriptions.insertOneUnsafe({ ...subscription, client_id: client.client_id, destination_id: destination._id });
	return sendSuccessApiResponse(reply, subscription, { status_code: '201' });
}
