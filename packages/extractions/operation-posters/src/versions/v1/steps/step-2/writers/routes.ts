/* * */

import { type GtfsStrictV30Routes } from '@tmlmobilidade/go-types-gtfs-strict';
import { GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { GtfsHitouchRoutesSchema } from '../../../gtfs-types/routes/routes.js';
import { type OperationPostersV1Context } from '../../context/type.js';
import { getPosterRouteId } from '../../../utils/get-poster-route-id.js';
import { yieldToEventLoop } from '../../../utils/yield-to-event-loop.js';

/* * */

export async function exportRoutesFile(stepsContext: OperationPostersV1Context, sqlTables: GtfsStrictV30SQLTables): Promise<Map<string, string>> {
	//

	//
	// Map the source routes to poster routes

	const posterRoutes = new Map<string, GtfsStrictV30Routes>();
	const routeIds = new Map<string, string>();

	//
	// Export the routes

	for (const route of sqlTables.routes.all('ORDER BY route_id ASC')) {
		const routeId = getPosterRouteId(route.route_id);
		routeIds.set(route.route_id, routeId);
		if (!posterRoutes.has(routeId) || route.route_id === `${routeId}_0`) {
			posterRoutes.set(routeId, route);
		}
	}

	//
	// Validate and write routes.txt

	let exportedRows = 0;

	//
	// Export the routes

	for (const [routeId, route] of posterRoutes) {
		//
		// Validate the route data

		const data = GtfsHitouchRoutesSchema.parse({
			agency_id: route.agency_id,
			route_color: route.route_color ?? undefined,
			route_id: routeId,
			route_long_name: route.route_long_name ?? undefined,
			route_short_name: route.route_short_name ?? undefined,
			route_text_color: route.route_text_color ?? undefined,
			route_type: route.route_type,
		});

		//
		// Write the route data

		await stepsContext.step_2.writers.routes.write(data);
		await yieldToEventLoop(++exportedRows);
	}

	//
	// Flush routes.txt

	await stepsContext.step_2.writers.routes.flush();

	Logger.info({ message: 'Exported routes.txt file.' });

	return routeIds;
}
