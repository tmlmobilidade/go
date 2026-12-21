/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type ArrivalSubscription, type UpdateArrivalSubscriptionDto, UpdateArrivalSubscriptionSchema } from '@tmlmobilidade/go-types-hub';

/**
 * Updates a subscription without changing its daily reservation.
 * @param request The request object.
 * @param reply The reply object.
 */
export async function updateArrivalSubscriptionHandler(request: FastifyRequest<{ Body: UpdateArrivalSubscriptionDto, Params: { id: string } }>, reply: FastifyReply<ArrivalSubscription>) {
	//

	//
	// Validate the editable fields

	const validated = UpdateArrivalSubscriptionSchema.safeParse(request.body);
	if (!validated.success) {
		return sendErrorApiResponse(reply, { error: validated.error.message, status_code: '400' });
	}

	//
	// Update only editable fields atomically

	const subscription = await goDb.hub.arrivalSubscriptions.updateSubscription(request.params.id, validated.data);
	if (!subscription) {
		return sendErrorApiResponse(reply, { error: 'Arrival subscription not found', status_code: '404' });
	}

	return sendSuccessApiResponse(reply, subscription);
}
