/* * */

import { type StopToCanvasExt } from '@tmlmobilidade/go-types-gtfs-hitouch';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type ExportHitouchConfig } from '../../steps/step-3/export-hitouch-config.js';
import { type StopCanvasGroup, type StopRouteDirection } from '../../types/interfaces.js';
import { getPosterRouteId } from '../get-poster-route-id.js';
import { getAutomaticCanvasProfile } from '../helpers/get-automatic-canvas-profile.js';

/* * */

/** Choose a Canvas profile from all routes serving each stop. */
export function buildStopCanvasTargets(rows: StopRouteDirection[], config: Pick<ExportHitouchConfig, 'canvas_profile' | 'content'>): StopToCanvasExt[] {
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

	const targets: StopToCanvasExt[] = [];
	for (const [stopId, stop] of stops) {
		const canvasProfile = config.content === 'all' || config.canvas_profile === 'auto'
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
