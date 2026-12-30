/* * */

import { type OperationPostersV1ExtractionProperties } from '@tmlmobilidade/go-types-extractions';
import { type GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchStopsToCanvasExt } from '../../../gtfs-types/stops-to-canvas-ext/stops-to-canvas-ext.js';
import { type OperationPostersV1Context } from '../../context/type.js';

/* * */

export async function exportStopsToCanvasExtFile(stepsContext: OperationPostersV1Context, sqlTables: GtfsStrictV30SQLTables, properties: OperationPostersV1ExtractionProperties) {
	//

	//
	// Get the line and stop IDs

	const lineIds = properties.filters.line_ids ?? [];
	const stopIds = properties.filters.stop_ids ?? [];

	//
	// Initialize the stops to canvas ext array

	const stopsToCanvasExt: GtfsHitouchStopsToCanvasExt[] = [];

	//
	// Build the stop canvas targets for stops mode

	if (properties.filters.mode === 'stops') {
		//
		// Get the stop canvas targets for the stops

		for (const stopId of stopIds) {
			// const canvasProfile = properties.filters.mode === 'stops' && properties.canvas_profile === 'auto'
			// 	? getAutomaticCanvasProfile()
			// 	: properties.canvas_profile;

			stopsToCanvasExt.push({
				canvas_profile: '0Master.C',
				direction_id: 0,
				stop_id: stopId,
			});
		}
	}

	//
	// Build the stop canvas targets for lines mode

	if (properties.filters.mode === 'lines' && lineIds.length) {
		//
		// Select each stop once across the selected routes and directions

		const stops = sqlTables.stop_times.query<{ stop_id: string }>(
			` SELECT DISTINCT stop_times.stop_id
			FROM stop_times
			INNER JOIN trips ON trips.trip_id = stop_times.trip_id
			WHERE trips.route_id IN (${lineIds.map(() => '?').join(', ')})
			ORDER BY stop_times.stop_id ASC `,
			lineIds,
		);

		//
		// Build the stop canvas targets

		for (const { stop_id: stopId } of stops) {
			stopsToCanvasExt.push({
				canvas_profile: '0Master.C',
				direction_id: 0,
				stop_id: stopId,
			});
		}
	}

	//
	// Flush stopsToCanvasExt.txt

	stepsContext.step_2.writers.stops_to_canvas_ext.write(stopsToCanvasExt);
	stepsContext.step_2.writers.stops_to_canvas_ext.flush();

	Logger.info({ message: 'Exported stopsToCanvasExt.txt file.' });
}
