/* * */

import { type RoutesToCanvasExt } from '@tmlmobilidade/go-types-gtfs-hitouch';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type OperationPostersV1Context, type OperationPostersV1Tables } from '../steps/context/type.js';
import { type ExportHitouchConfig } from '../steps/step-3/export-hitouch-config.js';
import { yieldToEventLoop } from '../utils/yield-to-event-loop.js';

/* * */

export async function exportRoutesToCanvasExtFile(context: OperationPostersV1Context, sqlTables: OperationPostersV1Tables, exportConfig: ExportHitouchConfig, routeIds: ReadonlyMap<string, string>) {
	//

	//
	// Skip route poster targets when exporting stop schedules
	// Line filters also select stop schedules through stopsToCanvasExt.txt.

	if (exportConfig.content === 'all' || exportConfig.content === 'stops' || exportConfig.content === 'lines') {
		Logger.info({ message: 'Skipped routesToCanvasExt.txt file for stop schedule export.' });
		return;
	}

	//
	// Select and deduplicate route targets by poster route and direction

	const directions = sqlTables.trips.query<{ direction_id: number, route_id: string }>(
		` SELECT DISTINCT trips.route_id, trips.direction_id
		FROM trips
		ORDER BY trips.route_id ASC, trips.direction_id ASC `,
		[],
	);
	const targets = new Map<string, RoutesToCanvasExt>();
	for (const row of directions) {
		const routeId = routeIds.get(row.route_id);
		if (!routeId) throw new Error(`Cannot export canvas target: route ${row.route_id} was not exported.`);
		targets.set(JSON.stringify([routeId, row.direction_id]), {
			canvas_profile: '08.01.RouteTimeTable.001',
			direction_id: row.direction_id,
			route_id: routeId,
		});
	}

	if (!targets.size) {
		throw new Error('The selected line filter removes every route poster target.');
	}

	//
	// Export the route targets

	let exportedRows = 0;

	for (const target of targets.values()) {
		//
		// Write the route target

		await context.writers.routes_to_canvas_ext.write(target);
		await yieldToEventLoop(++exportedRows);
	}

	//
	// Flush routesToCanvasExt.txt

	await context.writers.routes_to_canvas_ext.flush();

	Logger.info({ message: 'Exported routesToCanvasExt.txt file.' });
}
