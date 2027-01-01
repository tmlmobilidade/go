/* * */

import { type GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchRoutes, GtfsHitouchRoutesSchema } from '../../../gtfs-types/routes/routes.js';
import { type OperationPostersV1Context } from '../../context/type.js';
import { normalizeRouteId } from '../utils/normalize-route-id.js';

/* * */

export async function exportRoutesFile(stepsContext: OperationPostersV1Context, sqlTables: GtfsStrictV30SQLTables) {
	//

	//
	// Group routes by normalized ID

	const routes = new Map<string, GtfsHitouchRoutes>();

	for (const routeData of sqlTables.routes.all('ORDER BY route_id ASC')) {
		//
		// Validate the route data

		const data = GtfsHitouchRoutesSchema.parse({
			agency_id: 'tml',
			route_color: routeData.route_color ?? undefined,
			route_id: normalizeRouteId(routeData.route_id),
			route_long_name: routeData.route_long_name ?? undefined,
			route_short_name: routeData.route_short_name ?? undefined,
			route_text_color: routeData.route_text_color ?? undefined,
			route_type: routeData.route_type,
		});

		//
		// Keep the first variant so later variants cannot overwrite the _0 route

		if (!routes.has(data.route_id)) routes.set(data.route_id, data);
	}

	//
	// Write and flush routes.txt

	await stepsContext.step_2.writers.routes.write(Array.from(routes.values()));
	await stepsContext.step_2.writers.routes.flush();

	Logger.info({ message: 'Exported routes.txt file.' });
}
