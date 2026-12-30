/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { labDb } from '@tmlmobilidade/go-interfaces-labdb';
import { type RidesMapData, type RidesMapRequest, RidesMapRequestSchema } from '@tmlmobilidade/go-operation-pckg-types';
import { filterPermissionResourceValues, PermissionCatalog } from '@tmlmobilidade/go-types-permissions';

import { getRidesMapData } from '../utils/get-rides-map-data.js';

/**
 * Return the scheduled paths and latest vehicle positions for visible rides.
 */
export async function listRidesMapHandler(request: FastifyRequest<{ Body: RidesMapRequest }>, reply: FastifyReply<RidesMapData>) {
	//

	//
	// Only resolve trips and shapes through rides the user can read.

	const result = RidesMapRequestSchema.safeParse(request.body);
	if (!result.success) return sendErrorApiResponse(reply, { error: result.error, status_code: '400' });

	const { actions, scope } = PermissionCatalog.all.rides;

	//
	// Filter the agency IDs to only include those the user has read access to.

	const agencyIds = filterPermissionResourceValues<string>({
		action: actions.analysis_read,
		permissions: request.permissions,
		resourceKey: 'agency_ids',
		scope,
		values: result.data.agency_ids,
	});

	if (!agencyIds.length) return sendSuccessApiResponse(reply, { rides: [], shapes: [] });

	//
	// Fetch the map data

	const data = await getRidesMapData(labDb, { ...result.data, agency_ids: agencyIds });

	return sendSuccessApiResponse(reply, data);
}
