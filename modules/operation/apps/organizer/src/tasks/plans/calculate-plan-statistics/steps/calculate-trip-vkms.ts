/* * */

import { GtfsShapesSchema } from '@tmlmobilidade/go-types-gtfs';
import { type GtfsSQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { distance } from '@turf/distance';

/* * */

/** The columns of trips.txt needed to calculate the VKM. */
interface TripShape {
	service_id: string
	shape_id: null | string
	trip_id: string
}

/** The coordinates of one point of shapes.txt, as stored by the importer. */
interface ShapePoint {
	shape_pt_lat: null | number | string
	shape_pt_lon: null | number | string
}

/** Validates and converts the coordinates of a shape point to numbers. */
const ShapeCoordinatesSchema = GtfsShapesSchema.pick({ shape_pt_lat: true, shape_pt_lon: true });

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
		// If the trip has no shape, or the shape has fewer than two points,
		// use the shape_dist_traveled values from stop_times.txt instead.

		distanceKm ??= calculateStopTimesDistance(gtfs.stop_times, trip.trip_id);
		if (distanceKm === null) {
			const reason = trip.shape_id ? `insufficient geometry for shape "${trip.shape_id}" of trip` : 'missing shape for trip';
			throw new Error(`Cannot calculate VKMs: ${reason} "${trip.trip_id}". No usable stop time distance.`);
		}

		//
		// Add the trip distance for each day it runs.

		totalVkms += distanceKm * nDays;
	}

	return totalVkms;
}

/* * */

/**
 * Calculates the length of a shape from its coordinates, by adding the distance between consecutive points.
 * The result depends only on the geometry, not on the shape_dist_traveled values of the GTFS.
 * @param shapes The shapes table imported by importPlanGtfs.
 * @param shapeId The ID of the shape to measure.
 * @param tripId The ID of the trip that uses the shape, used in error messages.
 * @returns The length of the shape in kilometers, or null if the shape has fewer than two points.
 * @throws An error if any point of the shape has missing or invalid coordinates.
 */
function calculateShapeDistance(shapes: GtfsSQLTables['shapes'], shapeId: string, tripId: string): null | number {
	//

	//
	// Load the points of the shape in the order they are traveled.
	// The sequence is stored as text, so it is cast to sort numerically.

	const points = shapes.query<ShapePoint>(`
		SELECT shape_pt_lat, shape_pt_lon
		FROM shapes
		WHERE shape_id = ?
		ORDER BY CAST(shape_pt_sequence AS INTEGER)
	`, [shapeId]);

	// A shape with fewer than two points has no length.
	if (points.length < 2) return null;

	//
	// Validate the coordinates of every point. Empty values are rejected explicitly,
	// because they would otherwise be converted to 0 and produce a wrong distance.

	const coordinates = points.map((point) => {
		const parsed = ShapeCoordinatesSchema.safeParse(point);
		if (!String(point.shape_pt_lat ?? '').trim() || !String(point.shape_pt_lon ?? '').trim() || !parsed.success) {
			throw new Error(`Cannot calculate VKMs: invalid coordinates for shape "${shapeId}" of trip "${tripId}".`);
		}
		return parsed.data;
	});

	//
	// Add the great-circle distance between each pair of consecutive points.

	let distanceKm = 0;
	for (let index = 1; index < coordinates.length; index++) {
		const previous = coordinates[index - 1];
		const current = coordinates[index];
		distanceKm += distance(
			[previous.shape_pt_lon, previous.shape_pt_lat],
			[current.shape_pt_lon, current.shape_pt_lat],
			{ units: 'kilometers' },
		);
	}

	return distanceKm;
}

/* * */

/**
 * Calculates the distance of a trip from the shape_dist_traveled values in stop_times.txt.
 * Used only when the trip has no usable shape. GO feeds record these values in meters.
 * @param stopTimes The stop_times table imported by importPlanGtfs.
 * @param tripId The ID of the trip to measure.
 * @returns The distance of the trip in kilometers, or null if it cannot be calculated from stop_times.
 */
function calculateStopTimesDistance(stopTimes: GtfsSQLTables['stop_times'], tripId: string): null | number {
	//

	//
	// Load the stops of the trip in the order they are served.

	const stops = stopTimes.all('WHERE trip_id = ? ORDER BY CAST(stop_sequence AS INTEGER)', [tripId]);
	if (stops.length < 2) return null;

	//
	// shape_dist_traveled is cumulative along the shape, and a trip can start partway along it,
	// so the trip distance is the difference between the last and the first stop.
	// Empty values become NaN and are rejected, as are values that do not increase.

	const first = Number(String(stops[0].shape_dist_traveled ?? '').trim() || NaN);
	const last = Number(String(stops[stops.length - 1].shape_dist_traveled ?? '').trim() || NaN);
	if (!Number.isFinite(first) || !Number.isFinite(last) || first < 0 || last <= first) return null;

	// Convert from meters to kilometers.
	return (last - first) / 1000;
}
