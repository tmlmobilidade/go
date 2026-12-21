/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { labDb } from '@tmlmobilidade/go-interfaces-labdb';
import { filterPermissionResourceValues } from '@tmlmobilidade/go-types-permissions';
import { type SimplifiedVehicleEvent } from '@tmlmobilidade/go-types-vehicle-events';

/**
 * Retrieves the latest valid GPS report across the vehicle's permitted agency codes.
 * @param request Fastify request containing vehicle ID in params
 * @param reply Fastify reply
 */
export async function getLastVehicleEventHandler(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply<SimplifiedVehicleEvent>) {
	//

	//
	// The route uses the fleet registration. GPS reports use the code on each flag.

	const vehicle = await goDb.operation.vehicles.findById(request.params.id, { projection: { flags: 1 } });
	if (!vehicle) return sendErrorApiResponse(reply, { error: 'Vehicle not found', status_code: '404' });

	const pairs = (vehicle.flags ?? []).flatMap((flag) => {
		const agencyIds = filterPermissionResourceValues<string>({
			action: 'read',
			permissions: request.permissions,
			resourceKey: 'agency_ids',
			scope: 'vehicles',
			values: flag.agency_ids,
		});

		// Older fleet records store vehicle_id as an array of operator codes.
		const vehicleIds = [flag.vehicle_id].flat().filter(Boolean);
		return agencyIds.flatMap(agencyId => vehicleIds.map(vehicleId => ({ agencyId, vehicleId })));
	});

	if (!pairs.length) return sendErrorApiResponse(reply, { error: 'No last event found for vehicle', status_code: '404' });

	//
	// Keep agency and vehicle codes paired. Ignore invalid fixes before ordering.

	const [lastEvent] = await labDb.queryFromString<SimplifiedVehicleEvent>(
		`
			SELECT *
			FROM operation.simplified_vehicle_events
			WHERE (agency_id, vehicle_id) IN arrayZip($1, $2)
				AND created_at BETWEEN 1 AND $3
				AND latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180
				AND (latitude != 0 OR longitude != 0)
			ORDER BY created_at DESC, received_at DESC
			LIMIT 1
			SETTINGS use_statistics = 0
		`,
		{ 1: pairs.map(pair => pair.agencyId), 2: pairs.map(pair => pair.vehicleId), 3: Date.now() },
	);

	if (!lastEvent) return sendErrorApiResponse(reply, { error: 'No last event found for vehicle', status_code: '404' });

	return sendSuccessApiResponse(reply, lastEvent);
}
