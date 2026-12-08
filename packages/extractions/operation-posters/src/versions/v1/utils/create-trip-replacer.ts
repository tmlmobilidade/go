/* * */

import { Logger } from '@tmlmobilidade/go-utils-telemetry';
import { generateRandomString } from '@tmlmobilidade/strings';

import { type OperationPostersV1Tables } from '../types/context.js';
import { type CalendarService, type DateGroup, type TripGroup } from '../types/interfaces.js';

/* * */

/** Prepare a transaction that replaces each merged trip group and reuses matching services. */
export function createTripReplacer(tables: OperationPostersV1Tables, services: Map<string, CalendarService>) {
	//

	//
	// Prepare indexed deletions once for the complete rebuild

	const database = tables._db.databaseInstance;
	// The shape/trip index cannot serve deletions by trip_id alone.
	database.exec('CREATE INDEX IF NOT EXISTS idx_trips_trip_id ON trips (trip_id)');
	const deleteTrip = database.prepare('DELETE FROM trips WHERE trip_id = ?');
	const deleteStopTimes = database.prepare('DELETE FROM stop_times WHERE trip_id = ?');

	//
	// Delete source trips and commit all replacements in the same transaction

	const replacer = database.transaction((group: TripGroup, dateGroups: DateGroup[]) => {
		for (const tripId of group.tripIds) {
			deleteTrip.run(tripId);
			deleteStopTimes.run(tripId);
		}

		//
		// Reuse services with identical dates, periods and day types within the same plan

		for (const dateGroup of dateGroups) {
			const dates = [...dateGroup.dates].sort((a, b) => a - b);
			const key = `${dateGroup.year_period.code}|${dateGroup.day_type}|${dates.join('|')}`;

			let service = services.get(key);
			if (!service) {
				service = { _id: generateRandomString({ length: 6 }), dates, day_type: dateGroup.day_type, year_period: dateGroup.year_period };
				services.set(key, service);
			}

			const tripId = `${group.trip.trip_id}|${service._id}`;
			tables.trips.write({ ...group.trip, service_id: service._id, trip_id: tripId });
			for (const stopTime of group.stopTimes) tables.stop_times.write({ ...stopTime, trip_id: tripId });
		}

		//
		// Flush the trips and stop times

		tables.trips.flush();
		tables.stop_times.flush();
	});

	//
	// Return trip replacer

	Logger.info({ message: `Created trip replacer for ${services.size} services.` });
	return replacer;
}
