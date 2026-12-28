/* * */

import { getQualifiedRouteId } from '@tmlmobilidade/go-utils-gtfs-export';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchRoutes, GtfsHitouchRoutesSchema } from '../../../gtfs-types/routes/index.js';
import { type OperationPostersV1Context } from '../../context/type.js';

/* * */

export async function writeStep1CalendarDatesFile(stepsContext: OperationPostersV1Context, routesList: GtfsHitouchRoutes[]) {
	//

	const sortedRoutesList = routesList.sort((a, b) => a.route_id.localeCompare(b.route_id));

	for (const routeData of sortedRoutesList) {
		const parsedRouteRow: GtfsHitouchRoutes = {
			agency_id: routeData.agency_id,
			route_color: routeData.route_color,
			route_id: getQualifiedRouteId(routeData.agency_id, routeData.route_id),
			route_long_name: routeData.route_long_name,
			route_short_name: routeData.route_short_name,
			route_text_color: routeData.route_text_color,
			route_type: routeData.route_type,
		};
		const validatedRouteRow = GtfsHitouchRoutesSchema.parse(parsedRouteRow);
		await stepsContext.step_1.writers.routes.write(validatedRouteRow);
	}

	await stepsContext.step_1.writers.routes.flush();

	Logger.info({ message: 'Exported routes.txt file.' });
}
