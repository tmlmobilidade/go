/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';

/**
 * Deletes a subscription by ID.
 * @param request The request object.
 * @param reply The reply object.
 */
export async function deleteArrivalSubscriptionHandler(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply<null>) {
	//

	//
	// Delete the subscription and report missing IDs

	const result = await goDb.hub.arrivalSubscriptions.deleteById(request.params.id);
	if (!result.deletedCount) {
		return sendErrorApiResponse(reply, { error: 'Arrival subscription not found', status_code: '404' });
	}

	return sendSuccessApiResponse(reply, null);
}
