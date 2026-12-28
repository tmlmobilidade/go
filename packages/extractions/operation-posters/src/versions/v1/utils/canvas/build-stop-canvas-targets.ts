/* * */

import { OperationPostersV1ExtractionProperties } from '@tmlmobilidade/go-types-extractions';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchStopsToCanvasExt } from '../../gtfs-types/stops-to-canvas-ext/stops-to-canvas-ext.js';
import { type StopCanvasGroup, type StopRouteDirection } from '../../types/interfaces.js';
import { getPosterRouteId } from '../../steps/step-2/utils/get-poster-route-id.js';
import { getAutomaticCanvasProfile } from '../../steps/step-2/utils/get-automatic-canvas-profile.js';

/* * */

/** Choose a Canvas profile from all routes serving each stop. */
export function buildStopCanvasTargets(rows: StopRouteDirection[], config: Pick<OperationPostersV1ExtractionProperties, 'canvas_profile' | 'filters'>): GtfsHitouchStopsToCanvasExt[] {
	//

	//
	// Collect each stop's directions and distinct routes across those directions

	const stops = new Map<string, StopCanvasGroup>();
	for (const row of rows) {
		let stop = stops.get(row.stop_id);
		if (!stop) {
			stop = { directions: new Set(), routes: new Set(), stopCount: 0 };
			stops.set(row.stop_id, stop);
		}

		stop.directions.add(row.direction_id);
		stop.routes.add(getPosterRouteId(row.route_id));
		stop.stopCount = Math.max(stop.stopCount, row.stop_count);
	}

	//
	// Write the same profile for every direction serving the stop

	const targets: GtfsHitouchStopsToCanvasExt[] = [];
	for (const [stopId, stop] of stops) {
		// TODO: Check if user select to export all stops
		const canvasProfile = config.canvas_profile === 'auto'
			? getAutomaticCanvasProfile(stop.routes.size, stop.stopCount)
			: config.canvas_profile;

		for (const directionId of stop.directions) {
			targets.push({ canvas_profile: canvasProfile, direction_id: directionId, stop_id: stopId });
		}
	}

	//
	// Return stop canvas targets

	Logger.info({ message: `Built ${targets.length} stop canvas targets for ${stops.size} stops.` });
	return targets;
}
