/* * */

import { OperationPostersV1ExtractionProperties } from '@tmlmobilidade/go-types-extractions';
import { GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type OperationPostersV1Context } from '../../context/type.js';
import { type StopRouteDirection } from '../types.js';
import { buildStopCanvasTargets } from '../utils/canvas/build-stop-canvas-targets.js';
import { filterStopCanvasRoutes } from '../utils/canvas/filter-stop-canvas-routes.js';
import { yieldToEventLoop } from '../utils/yield-to-event-loop.js';

/* * */

export async function exportStopsToCanvasExtFile(stepsContext: OperationPostersV1Context, sqlTables: GtfsStrictV30SQLTables, properties: OperationPostersV1ExtractionProperties) {
	//

	const lineIds = properties.filters.mode === 'lines' ? properties.filters.line_ids : [];
	if (properties.filters.mode === 'lines' && !lineIds?.length) throw new Error('Select at least one line to export stop schedules.');

	// Select whole stops so their posters still cover every serving line and direction.
	const lineFilter = lineIds?.length
		? `WHERE stop_times.stop_id IN (
			SELECT st.stop_id
			FROM routes r
			JOIN trips t ON t.route_id = r.route_id
			JOIN stop_times st ON st.trip_id = t.trip_id
			WHERE r.route_short_name IN (${lineIds?.map(() => '?').join(', ')})
		)`
		: '';

	const servingRoutes = sqlTables.stop_times.query<StopRouteDirection>(
		` WITH trip_stop_counts AS (
			SELECT trip_id, COUNT(*) AS stop_count FROM stop_times GROUP BY trip_id
		)
		SELECT stop_times.stop_id, trips.direction_id, trips.route_id, MAX(trip_stop_counts.stop_count) AS stop_count
		FROM stop_times
		INNER JOIN trips ON trips.trip_id = stop_times.trip_id
		INNER JOIN trip_stop_counts ON trip_stop_counts.trip_id = trips.trip_id
		${lineFilter}
		GROUP BY stop_times.stop_id, trips.direction_id, trips.route_id
		ORDER BY stop_times.stop_id ASC, trips.direction_id ASC `,
		lineIds,
	);

	//
	// B. Resolve the stop filter and reject empty poster selections

	const filteredRoutes = properties.filters.mode === 'stops'
		? await filterStopCanvasRoutes(servingRoutes, properties)
		: servingRoutes;
	const targets = buildStopCanvasTargets(filteredRoutes, properties);

	if (!targets.length) {
		await stepsContext.step_2.writers.stops_to_canvas_ext.write(targets);
		await yieldToEventLoop(targets.length);
	}

	// D. Flush stopsToCanvasExt.txt

	await stepsContext.step_2.writers.stops_to_canvas_ext.flush();

	Logger.info({ message: 'Exported stopsToCanvasExt.txt file.' });
}
