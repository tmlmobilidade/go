/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { labDb } from '@tmlmobilidade/go-interfaces-labdb';
import { type ControllerRidesListFilters, ControllerRidesListFiltersSchema, type ControllerRidesListItem } from '@tmlmobilidade/go-operation-pckg-types';
import { filterPermissionResourceValues } from '@tmlmobilidade/go-types-permissions';
import { sqlPath } from '@tmlmobilidade/go-utils-sql';
import { readFile } from 'node:fs/promises';

import { buildRidesListQuery } from '../utils/build-rides-list-query.js';

/* * */

/**
 * Get rides by query.
 * @param request The Fastify request object.
 * @param reply The Fastify reply object.
 */
export async function listRidesHandler(request: FastifyRequest<{ Body: ControllerRidesListFilters }>, reply: FastifyReply<ControllerRidesListItem[]>) {
	//

	//
	// Apply permission filters to the request body

	request.body.agency_ids = filterPermissionResourceValues<string>({
		action: 'analysis_read',
		permissions: request.permissions,
		resourceKey: 'agency_ids',
		scope: 'rides',
		values: request.body.agency_ids,
	});

	//
	// Validate the filters

	const validatedFiltersResult = ControllerRidesListFiltersSchema.safeParse(request.body);
	if (!validatedFiltersResult.success) return sendErrorApiResponse(reply, { error: validatedFiltersResult.error, status_code: '400' });
	const validatedFilters = validatedFiltersResult.data;

	//
	// Build the ClickHouse query

	const queryTemplate = await readFile(sqlPath('operation', 'rides/list-rides.sql'), 'utf-8');
	const builtQuery = buildRidesListQuery(validatedFilters, queryTemplate);

	if (!builtQuery) return sendSuccessApiResponse(reply, []);

	let queryResult = await labDb.queryFromString<ControllerRidesListItem>(builtQuery.sql, builtQuery.params);

	//
	// Acceptance status lives in MongoDB (`ride-acceptances`), not ClickHouse.
	// Enrich and filter after the rides query. `none` means no acceptance document.
	// An exact `_id` search bypasses this filter too.

	if (validatedFilters.acceptance_statuses?.length) {
		const acceptances = await goDb.operation.rideAcceptances.findMany(
			{ _id: { $in: queryResult.map(ride => ride._id) } },
			{ projection: { acceptance_status: 1 } },
		);
		const statusByRideId = new Map(acceptances.map(acceptance => [acceptance._id, acceptance.acceptance_status]));

		const statuses = validatedFilters.acceptance_statuses.filter(status => status !== 'none');
		const includesNone = validatedFilters.acceptance_statuses.includes('none');

		queryResult = queryResult
			.map(ride => ({
				...ride,
				acceptance_status: statusByRideId.get(ride._id) ?? null,
			}))
			.filter((ride) => {
				if (builtQuery.exactRideSearch && ride._id === builtQuery.exactRideSearch) return true;
				if (ride.acceptance_status === null) return includesNone;
				return statuses.includes(ride.acceptance_status);
			});
	}

	//
	// Return the results

	return sendSuccessApiResponse(reply, queryResult);
}
