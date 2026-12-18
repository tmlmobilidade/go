/* * */

import { type PlanStatistics } from '@tmlmobilidade/go-types-operation';
import { type GtfsSQLTables } from '@tmlmobilidade/go-utils-import-gtfs';

import { calculateTotalVkms } from './calculate-total-vkms.js';
import { countLines } from './count-lines.js';
import { countTrips } from './count-trips.js';

/* * */

/** The statistics that come from the GTFS alone. The cost is added later, with the agency's price per kilometer. */
export type GtfsStatistics = Pick<PlanStatistics, 'line_count' | 'trip_count' | 'vkm_count'>;

/* * */

/**
 * Calculates the trips, lines and VKM of a plan from its imported GTFS.
 * The importer has already limited the GTFS to the plan's date range,
 * so all three values refer to the same period.
 * @param gtfs The GTFS tables imported by importPlanGtfs.
 * @returns The number of trips, the number of lines and the total VKM.
 * @throws An error if a required table is missing or the VKM cannot be calculated.
 */
export function calculateGtfsStatistics(gtfs: GtfsSQLTables): GtfsStatistics {
	//

	const tripCount = countTrips(gtfs);
	const lineCount = countLines(gtfs);
	const vkmCount = calculateTotalVkms(gtfs);

	return {
		line_count: lineCount,
		trip_count: tripCount,
		vkm_count: vkmCount,
	};
}
