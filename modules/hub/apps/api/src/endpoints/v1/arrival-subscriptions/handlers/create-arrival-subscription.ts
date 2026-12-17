/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type ArrivalSubscription, type CreateArrivalSubscriptionDto, CreateArrivalSubscriptionSchema } from '@tmlmobilidade/go-types-hub';

/**
 * Registers an arrival subscription for subsequent calculation and callback delivery.
 * @param request The request object.
 * @param reply The reply object.
 */
export async function createArrivalSubscriptionHandler(request: FastifyRequest<{ Body: CreateArrivalSubscriptionDto }>, reply: FastifyReply<ArrivalSubscription>) {
	//

	//
	// Validate the registration input

	const validatedSubscription = CreateArrivalSubscriptionSchema.safeParse(request.body);

	if (!validatedSubscription.success) {
		return sendErrorApiResponse(reply, {
			error: validatedSubscription.error.message,
			status_code: '400',
		});
	}

	//
	// Store an active subscription with its initial delivery state

	const subscription = await goDb.hub.arrivalSubscriptions.insertOne({
		...validatedSubscription.data,
		failure_count: 0,
		last_triggered_at: null,
		status: 'active',
	});

	return sendSuccessApiResponse(reply, subscription, { status_code: '201' });
}
