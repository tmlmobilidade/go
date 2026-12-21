/* * */

import { type labDb } from '@tmlmobilidade/go-interfaces-labdb';
import { RIDES_MAP_POSITION_MAX_AGE_MS, type RidesMapData, type RidesMapPosition, type RidesMapRequest, type RidesMapShape, type RidesMapStop } from '@tmlmobilidade/go-operation-pckg-types';
import { type Ride } from '@tmlmobilidade/go-types-operation';
import { Dates } from '@tmlmobilidade/go-utils-dates';

/* * */

type MapRide = Pick<Ride, '_id' | 'agency_id' | 'hashed_shape_id' | 'hashed_trip_id' | 'route_color' | 'route_short_name' | 'route_text_color' | 'start_time_scheduled' | 'trip_id'>;
type MapPosition = Pick<Ride, 'agency_id' | 'trip_id'> & RidesMapPosition;

// Trip IDs are scoped to an agency. Keep the same pairing as arrayZip in the query.
function getTripKey(agencyId: string, tripId: string) {
	return JSON.stringify([agencyId, tripId]);
}

/* * */

/**
 * Resolve the permitted ride IDs and current vehicle positions on every request.
 * Load shapes and stops only for rides missing from the map's schedule.
 */
export async function getRidesMapData(db: Pick<typeof labDb, 'queryFromString'>, request: RidesMapRequest): Promise<RidesMapData> {
	//

	//
	// Resolve trip IDs from the permitted rides on every refresh. Only the
	// first request for a schedule needs the shape, stop and route references.

	const scheduleIds = new Set(request.schedule_ride_ids ?? request.ride_ids);
	const scheduleColumns = scheduleIds.size ? ', hashed_shape_id, hashed_trip_id, route_color, route_short_name, route_text_color' : '';

	const rows = await db.queryFromString<MapRide>(`
		SELECT _id, agency_id, start_time_scheduled, trip_id${scheduleColumns}
		FROM operation.rides
		WHERE agency_id IN $1 AND operational_date = $2 AND _id IN $3
		ORDER BY updated_at DESC LIMIT 1 BY _id
		SETTINGS use_statistics = 0
	`, { 1: request.agency_ids, 2: request.operational_date, 3: request.ride_ids });

	if (!rows.length) return { rides: [], shapes: [] };

	//
	// Keep the same time window as ride detail. Skip the position query when
	// none of the selected trips overlap the last ten minutes.

	const end = Date.now();
	const start = end - RIDES_MAP_POSITION_MAX_AGE_MS;
	const rides = rows.map(ride => ({
		...ride,
		window: Dates.fromUnixMilliseconds(Number(ride.start_time_scheduled)).std_window,
	}));
	const schedules = rides.filter(ride => scheduleIds.has(ride._id));
	const currentTrips = rides.filter(({ window }) => window.start <= end && window.end >= start);

	//
	// Read shared paths and stops once per hash. Filter invalid coordinates
	// before LIMIT 1 BY so a bad fix cannot hide the latest valid position.

	const [shapes, stops, positions] = await Promise.all([
		schedules.length ? db.queryFromString<RidesMapShape>(`
			SELECT _id, shape_polyline
			FROM operation.hashed_shapes
			WHERE _id IN $1
			ORDER BY updated_at DESC LIMIT 1 BY _id
		`, { 1: [...new Set(schedules.map(ride => ride.hashed_shape_id))] }) : [],

		schedules.length ? db.queryFromString<RidesMapStop & { _id: string }>(`
			SELECT _id, arrival_time, departure_time, stop_id, stop_lat, stop_lon, stop_name, stop_sequence
			FROM operation.hashed_trips
			WHERE _id IN $1
			ORDER BY _id, stop_sequence, updated_at DESC LIMIT 1 BY _id, stop_sequence
		`, { 1: [...new Set(schedules.map(ride => ride.hashed_trip_id))] }) : [],

		currentTrips.length ? db.queryFromString<MapPosition>(`
			SELECT agency_id, trip_id, bearing, created_at, latitude, longitude, vehicle_id
			FROM operation.simplified_vehicle_events
			WHERE (agency_id, trip_id) IN arrayZip($1, $2) AND extra_trip_id IS NULL
				AND operational_date BETWEEN toYYYYMMDD(fromUnixTimestamp64Milli(toInt64($3)) - INTERVAL 1 DAY)
					AND toYYYYMMDD(fromUnixTimestamp64Milli(toInt64($4)) + INTERVAL 1 DAY)
				AND created_at BETWEEN $3 AND $4
				AND latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180
				AND (latitude != 0 OR longitude != 0)
			ORDER BY created_at DESC LIMIT 1 BY agency_id, trip_id, vehicle_id
			SETTINGS use_statistics = 0
		`, { 1: currentTrips.map(ride => ride.agency_id), 2: currentTrips.map(ride => ride.trip_id), 3: start, 4: end }) : [],
	]);

	//
	// Group the ordered stops by the hashed trip from the schedule.

	const stopsByTrip = new Map<string, RidesMapStop[]>();
	for (const { _id, ...stop } of stops) {
		const path = stopsByTrip.get(_id);
		if (path) path.push(stop);
		else stopsByTrip.set(_id, [stop]);
	}

	//
	// A trip may have more than one vehicle. Keep one position for each.

	const positionsByTrip = new Map<string, RidesMapPosition[]>();
	for (const { agency_id: agencyId, trip_id: tripId, ...position } of positions) {
		const key = getTripKey(agencyId, tripId);
		const tripPositions = positionsByTrip.get(key);
		if (tripPositions) tripPositions.push(position);
		else positionsByTrip.set(key, [position]);
	}

	//
	// An empty positions array means the ride loaded without a recent fix.
	// The map treats a missing ride as an incomplete refresh.

	return {
		rides: rides.map((ride) => {
			const { window } = ride;
			const tripPositions = positionsByTrip.get(getTripKey(ride.agency_id, ride.trip_id)) ?? [];
			const ridePositions = {
				_id: ride._id,
				positions: tripPositions.filter(position => position.created_at >= window.start && position.created_at <= window.end),
			};
			if (!scheduleIds.has(ride._id)) return ridePositions;

			return {
				...ridePositions,
				hashed_shape_id: ride.hashed_shape_id,
				route_color: ride.route_color,
				route_short_name: ride.route_short_name,
				route_text_color: ride.route_text_color,
				stops: stopsByTrip.get(ride.hashed_trip_id) ?? [],
			};
		}),
		shapes,
	};
}
