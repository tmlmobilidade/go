// /* * */

// import { type GtfsStrictV30StopTimes, type GtfsStrictV30Trips } from '@tmlmobilidade/go-types-gtfs-strict';
// import { GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
// import { Logger } from '@tmlmobilidade/go-utils-telemetry';

// import { type CalendarService, type DateGroup } from '../../types.js';
// import { yieldToEventLoop } from '../../utils/yield-to-event-loop.js';
// import { createTripReplacer } from './create-trip-replacer.js';
// import { groupServiceDates } from './group-service-dates.js';
// import { groupTripsByStopTimes } from './group-trips-by-stop-times.js';

// /* * */

// /**
//  * Merge identical trip schedules and rebuild services by plan and day type.
//  *
//  * @param datesByService - Each source service's dates grouped by period and day type.
//  * @param tables - The tables to merge.
//  * @returns The rebuilt services.
//  */
// export async function rebuildCalendarServices(datesByService: ReadonlyMap<string, ReadonlyMap<string, DateGroup>>, tables: GtfsStrictV30SQLTables): Promise<CalendarService[]> {
// 	//

// 	//
// 	// Prepare shape IDs, service storage and reusable read queries

// 	const shapeIds = tables.trips.distinct('shape_id').sort();
// 	const totalTrips = tables.trips.size;
// 	const database = tables._db.databaseInstance;

// 	//
// 	// Prepare services map and reusable read queries

// 	const services = new Map<string, CalendarService>();
// 	const selectTrips = database.prepare('SELECT * FROM trips WHERE shape_id = ?');
// 	const selectStopTimes = database.prepare('SELECT * FROM stop_times WHERE trip_id = ? ORDER BY CAST(stop_sequence AS INTEGER) ASC');
// 	const getStopTimes = (tripId: string) => selectStopTimes.all(tripId) as GtfsStrictV30StopTimes[];

// 	//
// 	// Prepare progress tracking

// 	let processedShapes = 0;
// 	let processedTrips = 0;
// 	let processedGroups = 0;
// 	let lastProgressAt = Date.now();

// 	//
// 	// Track progress and yield while reading trips

// 	const logProgress = () => {
// 		if (Date.now() - lastProgressAt < 5_000) return;
// 		Logger.info({ message: `Rebuilding poster calendars: ${processedShapes}/${shapeIds.length} shapes, ${processedTrips}/${totalTrips} trips read.` });
// 		lastProgressAt = Date.now();
// 	};

// 	//
// 	// Callback for trip read

// 	const onTripRead = async () => {
// 		processedTrips++;
// 		logProgress();
// 		await yieldToEventLoop(processedTrips);
// 	};

// 	//
// 	// Prepare the transaction that replaces each merged trip group

// 	const replaceTrips = createTripReplacer(tables, services);

// 	//
// 	// Group each shape's schedules and rebuild its services

// 	Logger.info({ message: `Found ${shapeIds.length} unique shape IDs in trips.` });
// 	for (const shapeId of shapeIds) {
// 		const trips = selectTrips.all(shapeId) as GtfsStrictV30Trips[];
// 		if (!trips.length) continue;

// 		for (const group of await groupTripsByStopTimes(trips, getStopTimes, onTripRead)) {
// 			const dateGroups = groupServiceDates(group.serviceIds, datesByService);
// 			if (!dateGroups.length) continue;

// 			//
// 			// Replace trips and update progress

// 			replaceTrips(group, dateGroups);
// 			processedGroups++;
// 			logProgress();

// 			await yieldToEventLoop(processedGroups);
// 		}

// 		//
// 		// Update progress

// 		processedShapes++;
// 		logProgress();

// 		await yieldToEventLoop();
// 	}

// 	//
// 	// Return calendar services

// 	const calendarServices = [...services.values()];
// 	Logger.info({ message: `Rebuilt ${calendarServices.length} calendar services for ${shapeIds.length} shapes.` });
// 	return calendarServices;
// }
