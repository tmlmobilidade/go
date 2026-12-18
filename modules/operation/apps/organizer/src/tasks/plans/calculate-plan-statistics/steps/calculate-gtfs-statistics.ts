/* * */

import { type Plan, type PlanStatistics } from '@tmlmobilidade/go-types-operation';

import { calculateTotalVkms } from './calculate-total-vkms.js';
import { countLines } from './count-lines.js';
import { countTrips } from './count-trips.js';
import { importPlanGtfs } from './import-plan-gtfs.js';

/* * */

/** The statistics that come from the GTFS alone. The cost is added later, with the agency's price per kilometer. */
export type GtfsStatistics = Pick<PlanStatistics, 'line_count' | 'trip_count' | 'vkm_count'>;

/* * */

/**
 * Imports the normalized GTFS of a plan and calculates its trips, lines and VKM.
 * The import is limited to the plan's active dates, so all three values refer to the same period.
 * @param fileId The ID of the normalized GTFS attachment.
 * @param startDate The first active date of the plan.
 * @param endDate The last active date of the plan.
 * @returns The number of trips, the number of lines and the total VKM.
 * @throws An error if a required table is missing or the VKM cannot be calculated.
 */
export async function calculateGtfsStatistics(fileId: string, startDate: Plan['active_from'], endDate: Plan['active_until']): Promise<GtfsStatistics> {
	//

	const gtfs = await importPlanGtfs(fileId, startDate, endDate);

	try {
		return {
			line_count: countLines(gtfs),
			trip_count: countTrips(gtfs),
			vkm_count: calculateTotalVkms(gtfs),
		};
	} finally {
		// Close the connection to release the in-memory database.
		gtfs._db.databaseInstance.close();
	}
}
