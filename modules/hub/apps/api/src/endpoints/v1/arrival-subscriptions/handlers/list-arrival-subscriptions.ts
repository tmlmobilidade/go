/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type ArrivalSubscriptionListItem, ArrivalSubscriptionListItemSchema } from '@tmlmobilidade/go-types-hub';

/**
 * Lists subscription overviews.
 * @param request The request object.
 * @param reply The reply object.
 */
export async function listArrivalSubscriptionsHandler(request: FastifyRequest, reply: FastifyReply<ArrivalSubscriptionListItem[]>) {
	//

	//
	// Load and project subscription overviews

	const subscriptions = await goDb.hub.arrivalSubscriptions.findMany();
	if (!subscriptions.length) {
		return sendErrorApiResponse(reply, { error: 'No arrival subscriptions found', status_code: '404' });
	}

	return sendSuccessApiResponse(reply, ArrivalSubscriptionListItemSchema.array().parse(subscriptions));
}
