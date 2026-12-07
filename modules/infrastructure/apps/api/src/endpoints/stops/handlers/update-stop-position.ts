/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { type StopsUpdatePositionRequest, StopsUpdatePositionRequestSchema } from '@tmlmobilidade/go-infrastructure-pckg-types';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type Stop, type StopId } from '@tmlmobilidade/go-types-infrastructure';
import { locationSlotOsmIds } from '@tmlmobilidade/go-types-locations';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { Dates } from '@tmlmobilidade/go-utils-dates';

/* * */

export async function updateStopPositionHandler(request: FastifyRequest<{ Body: StopsUpdatePositionRequest, Params: { id: StopId } }>, reply: FastifyReply<Stop>) {
	const validatedRequest = StopsUpdatePositionRequestSchema.safeParse(request.body);

	if (!validatedRequest.success) {
		return sendErrorApiResponse(reply, { error: validatedRequest.error, status_code: '400' });
	}

	const foundStop = await goDb.infrastructure.stops.findById(request.params.id);

	if (!foundStop) {
		return sendErrorApiResponse(reply, { error: 'Stop not found', status_code: '404' });
	}

	const hasPermission = PermissionCatalog.hasPermissionResource({
		action: PermissionCatalog.all.stops.actions.edit_coordinates,
		permissions: request.permissions,
		resource_key: 'location_ids',
		scope: PermissionCatalog.all.stops.scope,
		value: locationSlotOsmIds(foundStop.location),
	});

	if (!hasPermission) {
		return sendErrorApiResponse(reply, { error: 'You are not authorized to update this stop', status_code: '403' });
	}

	const { stop_position: stopPosition } = validatedRequest.data;
	const stopsCollection = await goDb.infrastructure.stops.getCollection();
	const updatedStop = await stopsCollection.findOneAndUpdate(
		{ _id: foundStop._id },
		{ $set: {
			stop_position: stopPosition ? { ...stopPosition, source: 'manual' } : null,
			updated_at: Dates.now('utc').unix_milliseconds,
			updated_by: request.me._id,
		} },
		{ returnDocument: 'after' },
	);

	if (!updatedStop) {
		return sendErrorApiResponse(reply, { error: 'Stop not found', status_code: '404' });
	}

	return sendSuccessApiResponse(reply, updatedStop);
}
