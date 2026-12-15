/* * */

import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type OperationPostersV1Context, type OperationPostersV1Tables } from '../types/context.js';
import { type ExportHitouchConfig } from '../types/export-hitouch-config.js';
import { type StopRouteDirection } from '../types/interfaces.js';
import { buildStopCanvasTargets } from '../utils/build-stop-canvas-targets.js';
import { filterStopCanvasRoutes } from '../utils/filter-stop-canvas-routes.js';
import { yieldToEventLoop } from '../utils/yield-to-event-loop.js';

/* * */

export async function exportStopsToCanvasExtFile(context: OperationPostersV1Context, sqlTables: OperationPostersV1Tables, exportConfig: ExportHitouchConfig, agencyByRoute: ReadonlyMap<string, string>) {
	//

	//
	// A. Find the routes and longest trips serving each stop

	const lineIds = exportConfig.content === 'lines' ? exportConfig.line_ids : [];
	if (exportConfig.content === 'lines' && !lineIds.length) throw new Error('Select at least one line to export stop schedules.');

	// Select whole stops so their posters still cover every serving line and direction.
	const lineFilter = lineIds.length
		? `WHERE stop_times.stop_id ${exportConfig.filter_mode === 'exclude' ? 'NOT IN' : 'IN'} (
			SELECT st.stop_id
			FROM routes r
			JOIN trips t ON t.route_id = r.route_id
			JOIN stop_times st ON st.trip_id = t.trip_id
			WHERE r.route_short_name IN (${lineIds.map(() => '?').join(', ')})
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

	const filteredRoutes = exportConfig.content === 'stops'
		? await filterStopCanvasRoutes(servingRoutes, exportConfig, agencyByRoute)
		: servingRoutes;
	const targets = buildStopCanvasTargets(filteredRoutes, exportConfig);

	if (!targets.length) {
		if (exportConfig.content === 'lines') throw new Error('The selected line filter leaves no stops to export.');
		if (exportConfig.content === 'stops') {
			if (exportConfig.filter_mode === 'exclude') throw new Error('The selected stop filter excludes every served stop.');
			throw new Error('None of the selected stops are served by trips during the selected plan dates.');
		}
		return Logger.info({ message: 'Skipped stopsToCanvasExt.txt file because no stop directions were found.' });
	}

	//
	// C. Write stop targets

	let exportedRows = 0;

	for (const target of targets) {
		await context.writers.stops_to_canvas_ext.write(target);
		await yieldToEventLoop(++exportedRows);
	}

	//
	// D. Flush stopsToCanvasExt.txt

	await context.writers.stops_to_canvas_ext.flush();

	Logger.info({ message: 'Exported stopsToCanvasExt.txt file.' });
}
