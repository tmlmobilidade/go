/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type Alert, resolveAlertPublishStatus, type UpdateAlertDto } from '@tmlmobilidade/go-types-operation';
import { Dates } from '@tmlmobilidade/go-utils-dates';

/**
 * Updates an Alert in the database
 * @param request The request object
 * @param reply The reply object
 */
export async function updateAlertHandler(request: FastifyRequest<{ Body: UpdateAlertDto, Params: { id: string } }>, reply: FastifyReply<Alert>) {
	//

	//
	// Retrieve existing alert to resolve effective publish status

	const existingAlert = await goDb.operation.alerts.findOne({ _id: request.params.id });

	if (!existingAlert) {
		return sendErrorApiResponse(reply, {
			error: 'Alert not found for the given ID',
			status_code: '404',
		});
	}

	const resolvedPublishStatus = resolveAlertPublishStatus(
		{
			publish_end_date: request.body.publish_end_date !== undefined ? request.body.publish_end_date : existingAlert.publish_end_date,
			publish_start_date: request.body.publish_start_date !== undefined ? request.body.publish_start_date : existingAlert.publish_start_date,
			publish_status: request.body.publish_status ?? existingAlert.publish_status,
		},
		Dates.now('utc').unix_milliseconds,
	);

	const updatedAlertData = await goDb.operation.alerts.updateOne({ _id: request.params.id }, {
		...request.body,
		publish_status: resolvedPublishStatus,
		updated_by: request.me._id,
	});

	return sendSuccessApiResponse(reply, updatedAlertData);
}
