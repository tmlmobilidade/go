/* * */

import { readAgencyCache } from '@/utils/agency-cache.js';
import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { canAccessArrivalPattern } from '@tmlmobilidade/go-hub-pckg-utils';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { createWebhookSubscription, publicWebhookSubscription } from '@tmlmobilidade/go-providers-webhooks';
import { type ArrivalSubscription, CreateArrivalSubscriptionSchema, type HubV1ApiPattern } from '@tmlmobilidade/go-types-hub';

import { getArrivalServiceAccount } from '../client-auth.js';

/* * */

/**
 * Create a recurring arrival subscription for an authorized pattern and stop.
 */
export async function createSubscriptionHandler(request: FastifyRequest, reply: FastifyReply<ArrivalSubscription & { signing_secret: string }>) {
	//
	// Validate the request and check service-account access

	const account = getArrivalServiceAccount(request);
	const body = CreateArrivalSubscriptionSchema.safeParse(request.body);
	if (!body.success) return sendErrorApiResponse(reply, { error: body.error.message, status_code: '400' });

	const { pattern_id: patternId, stop_id: stopId } = body.data;
	const agencyId = patternId.slice(1, patternId.indexOf(']'));
	if (!canAccessArrivalPattern(account, 'create', patternId)) {
		return sendErrorApiResponse(reply, { error: 'Agency is not authorized for this service account', status_code: '403' });
	}

	//
	// Resolve the agency and published pattern

	const [agency, entries] = await Promise.all([
		goDb.core.agencies.findOne({ '_id': agencyId, 'open_data.services.eta_enabled': true }),
		readAgencyCache<HubV1ApiPattern[]>([agencyId], `network:patterns:${patternId}`),
	]);
	if (!agency) return sendErrorApiResponse(reply, { error: 'Agency has no native ETA service', status_code: '400' });
	const servesStop = entries.some(entry => entry.data.some(pattern =>
		pattern._id === patternId && pattern.agency_id === agencyId && pattern.path.some(waypoint => waypoint.stop_id === stopId)));
	if (!servesStop) return sendErrorApiResponse(reply, { error: 'Pattern does not serve this stop in the selected agency', status_code: '400' });

	//
	// Save the subscription and its delivery destination

	const subscription = {
		...body.data,
		...createWebhookSubscription(account._id, body.data.webhook_url),
		timezone: agency.timezone,
	};
	await goDb.hub.arrivalSubscriptions.insertOneUnsafe(subscription);
	return sendSuccessApiResponse(reply.header('cache-control', 'no-store'), {
		...publicWebhookSubscription(subscription),
		signing_secret: subscription.signing_secret,
	}, { status_code: '201' });
}
