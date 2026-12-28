/* * */

import { type FastifyReply, type FastifyRequest, sendSuccessApiResponse } from '@tmlmobilidade/go-clients-fastify';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { locationPermissionMatch } from '@tmlmobilidade/go-interfaces-locationsdb';
import { type PatternsStopListItem, PatternsStopListItemSchema } from '@tmlmobilidade/go-offer-pckg-types';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';

/**
 * Returns compact map and search data for Stops readable through the user's location permissions.
 * @param request The request object
 * @param reply The reply object
 */
export async function listPatternsStopsHandler(request: FastifyRequest, reply: FastifyReply<PatternsStopListItem[]>) {
	//

	const locationAccess = PermissionCatalog.getPermissionResourceAccess({
		checks: [{ action: PermissionCatalog.all.stops.actions.read, scope: PermissionCatalog.all.stops.scope }],
		permissions: request.permissions,
		resource_key: 'location_ids',
	});

	if (!locationAccess.allowAll && !locationAccess.values.length) return sendSuccessApiResponse(reply, []);

	const foundStops = await goDb.infrastructure.stops.findMany(
		locationAccess.allowAll ? {} : locationPermissionMatch(locationAccess.values),
		{
			projection: Object.fromEntries(Object.keys(PatternsStopListItemSchema.shape).map(key => [key, 1])),
		},
	);

	return sendSuccessApiResponse(reply, PatternsStopListItemSchema.array().parse(foundStops));
}
