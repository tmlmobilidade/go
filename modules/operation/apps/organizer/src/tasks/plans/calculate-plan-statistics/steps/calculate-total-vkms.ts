/* * */

import { type GtfsSQLTables } from '@tmlmobilidade/go-utils-import-gtfs';

import { calculateShapeDistance } from './calculate-shape-distance.js';

/* * */

/** The columns of trips.txt needed to calculate the VKM. */
interface TripShape {
	service_id: string
	shape_id: null | string
	trip_id: string
}

/* * */

/**
 * Calculates the total vehicle kilometers (VKM) of a plan.
 * For each trip, the VKM is its distance multiplied by the number of days it runs.
 * The total is the sum of the VKM of all trips.
 * The importer has already limited calendar_dates to the plan's date range and removed duplicate dates.
 * @param gtfs The GTFS tables imported by importPlanGtfs.
 * @returns The total VKM of the plan, in kilometers.
 * @throws An error if a required table is missing, or if the distance of a trip cannot be calculated.
 */
export function calculateTotalVkms(gtfs: GtfsSQLTables): number {
	//

	if (!gtfs.trips || !gtfs.shapes || !gtfs.calendar_dates) {
		throw new Error('Cannot calculate VKMs: trips, shapes or calendar dates are missing.');
	}

	//
	// Load only the columns needed from trips.txt.
	// Many trips share the same shape, so each shape distance is calculated once and cached.

	const trips = gtfs.trips.query<TripShape>('SELECT trip_id, service_id, shape_id FROM trips');
	const shapeDistances = new Map<string, null | number>();
	let totalVkms = 0;

	for (const trip of trips) {
		//

		//
		// Count the days this trip runs in the plan's date range.
		// Trips without service in the range do not add to the VKM.

		const nDays = gtfs.calendar_dates[trip.service_id]?.length;
		if (!nDays) continue;

		//
		// Calculate the distance from the shape geometry, using the cache when possible.

		let distanceKm = trip.shape_id ? shapeDistances.get(trip.shape_id) : null;
		if (trip.shape_id && distanceKm === undefined) {
			distanceKm = calculateShapeDistance(gtfs.shapes, trip.shape_id, trip.trip_id);
			shapeDistances.set(trip.shape_id, distanceKm);
		}

		//
		// A trip without a usable shape is a problem of the plan, so the calculation fails.

		if (distanceKm == null) {
			const reason = trip.shape_id ? `insufficient geometry for shape "${trip.shape_id}" of trip` : 'missing shape for trip';
			throw new Error(`Cannot calculate VKMs: ${reason} "${trip.trip_id}".`);
		}

		//
		// Add the trip distance for each day it runs.

		totalVkms += distanceKm * nDays;
	}

	return totalVkms;
}
