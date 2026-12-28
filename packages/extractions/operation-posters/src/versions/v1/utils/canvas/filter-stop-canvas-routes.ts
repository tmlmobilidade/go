/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';

import { type ExportHitouchConfig } from '../../steps/step-3/export-hitouch-config.js';
import { type StopRouteDirection } from '../../types/interfaces.js';

/* * */

export async function filterStopCanvasRoutes(rows: StopRouteDirection[], config: Pick<ExportHitouchConfig, 'filter_mode' | 'stop_ids'>, agencyByRoute: ReadonlyMap<string, string>): Promise<StopRouteDirection[]> {
	//

	//
	// Prefer a direct match anywhere in the combined GTFS

	const selectedIds = new Set(config.stop_ids);
	const missingIds = new Set(selectedIds);
	for (const row of rows) missingIds.delete(row.stop_id);

	//
	// Resolve missing IDs between infrastructure stops and their agency flags

	if (missingIds.size && rows.length) {
		const ids = Array.from(missingIds);
		const agencyIds = Array.from(new Set(agencyByRoute.values()));
		const stops = await goDb.infrastructure.stops.findMany({
			$or: [
				{ _id: { $in: ids } },
				{ flags: { $elemMatch: { agency_ids: { $in: agencyIds }, stop_id: { $in: ids } } } },
			],
		}, { projection: { _id: 1, flags: 1 } });

		const flagMatches = new Map(agencyIds.map(agencyId => [agencyId, new Set<string>()]));
		for (const stop of stops) {
			for (const flag of stop.flags ?? []) {
				for (const agencyId of flag.agency_ids) {
					const matches = flagMatches.get(agencyId);
					if (missingIds.has(stop._id)) matches?.add(flag.stop_id);
					if (missingIds.has(flag.stop_id)) matches?.add(stop._id);
				}
			}
		}

		// Once a flag identifies a served GTFS stop, select all its routes and directions.
		for (const row of rows) {
			const agencyId = agencyByRoute.get(row.route_id);
			if (agencyId !== undefined && flagMatches.get(agencyId)?.has(row.stop_id)) selectedIds.add(row.stop_id);
		}
	}

	//
	// Apply Include or Exclude to the original GTFS rows

	const exclude = config.filter_mode === 'exclude';
	return rows.filter(row => selectedIds.has(row.stop_id) !== exclude);
}
