/* * */

import { OperationPostersV1ExtractionProperties } from '@tmlmobilidade/go-types-extractions';
import { GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchRoutesToCanvasExt } from '../../../gtfs-types/routes-to-canvas-ext/routes-to-canvas-ext.js';
import { type OperationPostersV1Context } from '../../context/type.js';
import { getPosterRouteId } from '../utils/get-poster-route-id.js';
import { yieldToEventLoop } from '../utils/yield-to-event-loop.js';

/* * */

export async function exportRoutesToCanvasExtFile(stepsContext: OperationPostersV1Context, sqlTables: GtfsStrictV30SQLTables, properties: OperationPostersV1ExtractionProperties) {
	//

	//
	// Skip route poster targets when exporting stop schedules
	// Line filters also select stop schedules through stopsToCanvasExt.txt.

	if (properties.filters.mode === 'lines' || properties.filters.mode === 'stops') {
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

	const targets = new Map<string, GtfsHitouchRoutesToCanvasExt>();
	for (const row of directions) {
		//
		// Get the route ID

		const routeId = properties.filters.line_ids?.includes(row.route_id) ? (row.route_id) : getPosterRouteId(row.route_id);
		if (!routeId) throw new Error(`Cannot export canvas target: route ${row.route_id} was not exported.`);

		//
		// Set the route target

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

		await stepsContext.step_2.writers.routes_to_canvas_ext.write(target);
		await yieldToEventLoop(++exportedRows);
	}

	//
	// Flush routesToCanvasExt.txt

	await stepsContext.step_2.writers.routes_to_canvas_ext.flush();

	Logger.info({ message: 'Exported routesToCanvasExt.txt file.' });
}
