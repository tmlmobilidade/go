/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type ArrivalSubscription, ArrivalSubscriptionSchema } from '@tmlmobilidade/go-types-hub';

/**
 * Returns a subscription by ID.
 * @param request The request object.
 * @param reply The reply object.
 */
export async function getArrivalSubscriptionHandler(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply<ArrivalSubscription>) {
	//

	//
	// Find the subscription

	const subscription = await goDb.hub.arrivalSubscriptions.findById(request.params.id);
	if (!subscription) {
		return sendErrorApiResponse(reply, { error: 'Arrival subscription not found', status_code: '404' });
	}

	return sendSuccessApiResponse(reply, ArrivalSubscriptionSchema.parse(subscription));
}
