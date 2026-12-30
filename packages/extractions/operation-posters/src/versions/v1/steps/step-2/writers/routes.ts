/* * */

import { GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { GtfsHitouchRoutesSchema } from '../../../gtfs-types/routes/routes.js';
// import { type GtfsHitouchRoutes } from '../../../gtfs-types/routes/routes.js';
import { type OperationPostersV1Context } from '../../context/type.js';

/* * */

export async function exportRoutesFile(stepsContext: OperationPostersV1Context, sqlTables: GtfsStrictV30SQLTables) {
	//

	//
	// Map the source routes to poster routes

	// const posterRoutes = new Map<string, GtfsHitouchRoutes>();

	//
	// Export the routes

	// for (const route of sqlTables.routes.all('ORDER BY route_id ASC')) {
	// 	const routeId = getPosterRouteId(route.route_id);
	// 	if (!posterRoutes.has(routeId) || route.route_id === `${routeId}_0`) {
	// 		posterRoutes.set(routeId, route);
	// 	}
	// }

	//
	// Export the routes

	for (const routeData of sqlTables.routes.all('ORDER BY route_id ASC')) {
		//
		// Validate the route data

		const data = GtfsHitouchRoutesSchema.parse({
			agency_id: 'tml',
			route_color: routeData.route_color ?? undefined,
			route_id: routeData.route_id,
			route_long_name: routeData.route_long_name ?? undefined,
			route_short_name: routeData.route_short_name ?? undefined,
			route_text_color: routeData.route_text_color ?? undefined,
			route_type: routeData.route_type,
		});

		//
		// Write the route data

		await stepsContext.step_2.writers.routes.write(data);
	}

	//
	// Flush routes.txt

	await stepsContext.step_2.writers.routes.flush();

	Logger.info({ message: 'Exported routes.txt file.' });
}
