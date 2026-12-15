/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type Stop, StopIdSchema } from '@tmlmobilidade/go-types-infrastructure';
import { locationSlotOsmIds } from '@tmlmobilidade/go-types-locations';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';

/* * */

/**
 * Returns a stop by ID for pattern shape editing.
 * @param request The request object
 * @param reply The reply object
 */
export async function getPatternStopHandler(request: FastifyRequest<{ Params: { stopId: string } }>, reply: FastifyReply<Stop>) {
	//

	const parsedStopId = StopIdSchema.safeParse(request.params.stopId);
	if (!parsedStopId.success) {
		return sendErrorApiResponse(reply, { error: parsedStopId.error, status_code: '400' });
	}

	const foundStop = await goDb.infrastructure.stops.findById(parsedStopId.data);
	if (!foundStop) {
		return sendErrorApiResponse(reply, { error: 'Stop not found.', status_code: '404' });
	}

	const hasPermission = PermissionCatalog.hasPermissionResource({
		action: PermissionCatalog.all.stops.actions.read,
		permissions: request.permissions,
		resource_key: 'location_ids',
		scope: PermissionCatalog.all.stops.scope,
		value: locationSlotOsmIds(foundStop.location),
	});

	if (!hasPermission) {
		return sendErrorApiResponse(reply, { error: 'User does not have permission to read this stop.', status_code: '403' });
	}

	return sendSuccessApiResponse(reply, foundStop);
}
