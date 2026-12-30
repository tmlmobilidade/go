/* * */

import { type OperationPostersV1ExtractionProperties } from '@tmlmobilidade/go-types-extractions';
import { type GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchStopsToCanvasExt } from '../../../gtfs-types/stops-to-canvas-ext/stops-to-canvas-ext.js';
import { type OperationPostersV1Context } from '../../context/type.js';
import { type StopCanvasGroup } from '../types.js';
import { getAutomaticCanvasProfile } from '../utils/get-automatic-canvas-profile.js';
import { getPosterRouteId } from '../utils/get-poster-route-id.js';

/* * */

export async function exportStopsToCanvasExtFile(stepsContext: OperationPostersV1Context, sqlTables: GtfsStrictV30SQLTables, properties: OperationPostersV1ExtractionProperties) {
	//

	//
	// Select stops by exact route ID before considering all lines serving each stop

	const { line_ids: lineIds = [] } = properties.filters;
	const { stop_ids: selectedStopIds = [] } = properties.filters;

	let stopIds = properties.filters.mode === 'stops' ? selectedStopIds : [];

	if (properties.filters.mode === 'lines') {
		//
		// Select stops by exact line ID before considering all lines serving each stop

		const stops = sqlTables.stop_times.query<{ stop_id: string }>(
			`SELECT DISTINCT stop_times.stop_id
			FROM stop_times
			JOIN trips ON trips.trip_id = stop_times.trip_id
			WHERE trips.route_id IN (${lineIds.map(() => '?').join(', ')})
			ORDER BY stop_times.stop_id ASC`,
			lineIds,
		);

		//
		// Get the stop IDs

		stopIds = stops.map(stop => stop.stop_id);
	}

	//
	// Group stops by ID and count the number of lines serving each stop

	const stopsById = new Map<string, StopCanvasGroup>();
	const canvasProfile = properties.canvas_profile;

	//
	// Choose one canvas per stop using all the lines on its timetable

	if (canvasProfile === 'auto' && stopIds.length) {
		//
		// Count the whole trip before filtering to the stops being exported

		const rows = sqlTables.stop_times.query<{ route_id: string, stop_count: number, stop_id: string }>(
			`WITH trip_sizes AS (
				SELECT trip_id, COUNT(*) AS stop_count
				FROM stop_times
				GROUP BY trip_id
			)
			SELECT st.stop_id, trips.route_id, MAX(trip_sizes.stop_count) AS stop_count
			FROM stop_times st
			JOIN trips ON trips.trip_id = st.trip_id
			JOIN trip_sizes ON trip_sizes.trip_id = st.trip_id
			WHERE st.stop_id IN (${stopIds.map(() => '?').join(', ')})
			GROUP BY st.stop_id, trips.route_id`,
			stopIds,
		);

		//
		// Variants and opposite directions share a line on the poster

		for (const row of rows) {
			let stop = stopsById.get(row.stop_id);
			if (!stop) {
				stop = { routes: new Set(), stopCount: 0 };
				stopsById.set(row.stop_id, stop);
			}

			stop.routes.add(getPosterRouteId(row.route_id));
			stop.stopCount = Math.max(stop.stopCount, row.stop_count);
		}
	}

	//
	// Keep the selected order and the direction used in trips.txt

	const targets: GtfsHitouchStopsToCanvasExt[] = stopIds.map((stopId) => {
		const stop = stopsById.get(stopId);
		return {
			canvas_profile: canvasProfile === 'auto' ? getAutomaticCanvasProfile(stop?.routes.size ?? 0, stop?.stopCount ?? 0) : canvasProfile,
			direction_id: 0,
			stop_id: stopId,
		};
	});

	//
	// Write stopsToCanvasExt.txt

	await stepsContext.step_2.writers.stops_to_canvas_ext.write(targets);
	await stepsContext.step_2.writers.stops_to_canvas_ext.flush();

	Logger.info({ message: 'Exported stopsToCanvasExt.txt file.' });
}
