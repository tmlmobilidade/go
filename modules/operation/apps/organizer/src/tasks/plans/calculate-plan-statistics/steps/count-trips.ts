/* * */

import { type GtfsSQLTables } from '@tmlmobilidade/go-utils-import-gtfs';

/* * */

/**
 * Counts the trips of a plan, as defined in trips.txt.
 * Each trip is counted once, regardless of how many days it runs.
 * The days of service are only taken into account in the VKM.
 * @param gtfs The GTFS tables imported by importPlanGtfs.
 * @returns The number of trips with service in the plan's date range.
 * @throws An error if the trips table is missing.
 */
export function countTrips(gtfs: GtfsSQLTables): number {
	//

	if (!gtfs.trips) {
		throw new Error('Cannot calculate trips: the GTFS trips table is missing.');
	}

	//
	// The importer only keeps trips with service in the plan's date range.
	// The table size uses COUNT(*), so the trip records are not loaded into memory.

	return gtfs.trips.size;
}
