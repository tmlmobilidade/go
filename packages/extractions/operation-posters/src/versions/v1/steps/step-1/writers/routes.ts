/* * */

import { RoutesSchema } from '@tmlmobilidade/go-types-gtfs-hitouch';
import { type GtfsStrictV30Routes } from '@tmlmobilidade/go-types-gtfs-strict';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type OperationPostersV1Context, type OperationPostersV1Tables } from '../steps/context/type.js';

/* * */

export async function writeStep1RoutesFile(context: OperationPostersV1Context, sqlTables: OperationPostersV1Tables) {
	//

	for (const routeData of sortedRoutesList) {
		const parsedRouteRow: HubV1GtfsRoutesInput = {
			agency_id: routeData.agency_id,
			cemv_support: routeData.cemv_support,
			continuous_drop_off: routeData.continuous_drop_off,
			continuous_pickup: routeData.continuous_pickup,
			route_color: routeData.route_color,
			route_id: getQualifiedRouteId(routeData.agency_id, routeData.route_id),
			route_long_name: routeData.route_long_name,
			route_short_name: routeData.route_short_name,
			route_text_color: routeData.route_text_color,
			route_type: routeData.route_type,
		};
		const validatedRouteRow = HubV1GtfsRoutesSchema.parse(parsedRouteRow);
		await context.writers.routes.write(validatedRouteRow);
	}

	await context.writers.routes.flush();

	Logger.success(`Exported routes.txt file in ${timer.get()}.`);
}
