/* * */

import { type FastifyReply, type FastifyRequest, sendErrorApiResponse, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type PlanAgencyStop, type PlanStopsFilters, PlanStopsFiltersSchema } from '@tmlmobilidade/go-operation-pckg-types';
import { filterPermissionResourceValues, PermissionCatalog } from '@tmlmobilidade/go-types-permissions';

/**
 * List stops and flag references for agencies where the user can export posters.
 * @param request The Fastify request object.
 * @param reply The Fastify reply object.
 */
export async function listAgencyStopsHandler(request: FastifyRequest<{ Body: PlanStopsFilters }>, reply: FastifyReply<PlanAgencyStop[]>) {
	//

	//
	// Limit the requested agencies to those available for plan exports

	const filters = PlanStopsFiltersSchema.safeParse(request.body);
	if (!filters.success) return sendErrorApiResponse(reply, { error: filters.error, status_code: '400' });

	const agencyIds = filterPermissionResourceValues<string>({
		action: PermissionCatalog.all.plans.actions.generate_pdf_posters,
		permissions: request.permissions,
		resourceKey: 'agency_ids',
		scope: PermissionCatalog.all.plans.scope,
		values: filters.data.agency_ids,
	});

	if (!agencyIds.length) return sendSuccessApiResponse(reply, []);

	//
	// A shared stop can also have flags belonging to other agencies

	const stops = await goDb.infrastructure.stops.findMany({
		'flags.agency_ids': { $in: agencyIds },
		'is_deleted': { $ne: true },
	}, { projection: { '_id': 1, 'flags.agency_ids': 1, 'flags.stop_id': 1, 'name': 1 } });

	return sendSuccessApiResponse(reply, stops.map(stop => ({
		_id: stop._id,
		flags: stop.flags.flatMap((flag) => {
			const matchingIds = flag.agency_ids.filter(id => agencyIds.includes(id));
			return matchingIds.length ? [{ agency_ids: matchingIds, stop_id: flag.stop_id }] : [];
		}),
		name: stop.name,
	})));
}
