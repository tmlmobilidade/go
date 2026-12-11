/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type Alert, type CreateAlertDto, CreateAlertSchema, resolveAlertPublishStatus } from '@tmlmobilidade/go-types-operation';
import { Dates } from '@tmlmobilidade/go-utils-dates';

/**
 * Insert a new scheduled Alert into the database.
 * @param request The request object containing the alert data in the body.
 * @param reply The reply object.
 */
export async function createAlertHandler(request: FastifyRequest<{ Body: CreateAlertDto }>, reply: FastifyReply<Alert>) {
	//

	//
	// Validate the request body

	const validatedAlertResult = CreateAlertSchema.safeParse(request.body);
	if (!validatedAlertResult.success) return sendErrorApiResponse(reply, { error: validatedAlertResult.error, status_code: '400' });
	const validatedAlert = validatedAlertResult.data;

	const insertResult = await goDb.operation.alerts.insertOne({
		...validatedAlert,
		created_by: request.me._id,
		publish_status: resolveAlertPublishStatus(validatedAlert, Dates.now('utc').unix_milliseconds),
		updated_by: request.me._id,
	});

	if (!insertResult) {
		return sendErrorApiResponse(reply, {
			error: 'Failed to create alert',
			status_code: '500',
		});
	}

	return sendSuccessApiResponse(reply, insertResult, { status_code: '201' });
}
