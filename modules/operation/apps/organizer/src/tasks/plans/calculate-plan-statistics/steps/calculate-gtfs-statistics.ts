/* * */

import { type PlanStatistics } from '@tmlmobilidade/go-types-operation';
import { type GtfsSQLTables } from '@tmlmobilidade/go-utils-import-gtfs';

import { calculateTotalVkms } from './calculate-trip-vkms.js';
import { countLines } from './count-lines.js';
import { countTrips } from './count-trips.js';

/* * */

export type GtfsStatistics = Pick<PlanStatistics, 'line_count' | 'trip_count' | 'vkm_count'>;

/** Calculates the statistics of a GTFS already limited to the plan's date range by the importer. */
export function calculateGtfsStatistics(gtfs: GtfsSQLTables): GtfsStatistics {
	const tripCount = countTrips(gtfs);
	const lineCount = countLines(gtfs);
	const vkmCount = calculateTotalVkms(gtfs);

	return {
		line_count: lineCount,
		trip_count: tripCount,
		vkm_count: vkmCount,
	};
}
