/* * */

import { GtfsShapesSchema } from '@tmlmobilidade/go-types-gtfs';
import { type GtfsSQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { distance } from '@turf/distance';

/* * */

interface TripShape {
	service_id: string
	shape_id: null | string
	trip_id: string
}

interface ShapePoint {
	shape_pt_lat: null | number | string
	shape_pt_lon: null | number | string
}

const ShapeCoordinatesSchema = GtfsShapesSchema.pick({ shape_pt_lat: true, shape_pt_lon: true });

/* * */

/** Calculates total VKM from trip distances and service dates within the inclusive YYYYMMDD range. */
export function calculateTotalVkms(gtfs: GtfsSQLTables, startDate: number, endDate: number): number {
	if (!gtfs.trips || !gtfs.shapes || !gtfs.calendar_dates) {
		throw new Error('Cannot calculate VKMs: trips, shapes or calendar dates are missing.');
	}

	if (startDate > endDate) {
		throw new Error('Cannot calculate VKMs: the start date must not be after the end date.');
	}

	// Count service dates in the requested range. The importer already removes duplicate dates.
	const serviceDays = new Map(
		Object.entries(gtfs.calendar_dates).map(([serviceId, dates]) => [
			serviceId,
			(dates as number[]).filter((date: number) => date >= startDate && date <= endDate).length,
		]),
	);

	const trips = gtfs.trips.query<TripShape>('SELECT trip_id, service_id, shape_id FROM trips');
	const shapeDistances = new Map<string, null | number>();
	let totalVkms = 0;

	for (const trip of trips) {
		const nDays = serviceDays.get(trip.service_id);
		if (!nDays) continue;

		let distanceKm = trip.shape_id ? shapeDistances.get(trip.shape_id) : null;
		if (trip.shape_id && distanceKm === undefined) {
			distanceKm = calculateShapeDistance(gtfs.shapes, trip.shape_id, trip.trip_id);
			shapeDistances.set(trip.shape_id, distanceKm);
		}

		distanceKm ??= calculateStopTimesDistance(gtfs.stop_times, trip.trip_id);
		if (distanceKm === null) {
			const reason = trip.shape_id ? `insufficient geometry for shape "${trip.shape_id}" of trip` : 'missing shape for trip';
			throw new Error(`Cannot calculate VKMs: ${reason} "${trip.trip_id}". No usable stop time distance.`);
		}

		totalVkms += distanceKm * nDays;
	}

	return totalVkms;
}

function calculateShapeDistance(shapes: GtfsSQLTables['shapes'], shapeId: string, tripId: string): null | number {
	const points = shapes.query<ShapePoint>(`
		SELECT shape_pt_lat, shape_pt_lon
		FROM shapes
		WHERE shape_id = ?
		ORDER BY CAST(shape_pt_sequence AS INTEGER)
	`, [shapeId]);
	if (points.length < 2) return null;

	const coordinates = points.map((point) => {
		const parsed = ShapeCoordinatesSchema.safeParse(point);
		if (!String(point.shape_pt_lat ?? '').trim() || !String(point.shape_pt_lon ?? '').trim() || !parsed.success) {
			throw new Error(`Cannot calculate VKMs: invalid coordinates for shape "${shapeId}" of trip "${tripId}".`);
		}
		return parsed.data;
	});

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

function calculateStopTimesDistance(stopTimes: GtfsSQLTables['stop_times'], tripId: string): null | number {
	const stops = stopTimes.all('WHERE trip_id = ? ORDER BY CAST(stop_sequence AS INTEGER)', [tripId]);
	if (stops.length < 2) return null;

	// GO feeds record cumulative distances in kilometers. A trip can start partway along a shape.
	const first = Number(String(stops[0].shape_dist_traveled ?? '').trim() || NaN);
	const last = Number(String(stops[stops.length - 1].shape_dist_traveled ?? '').trim() || NaN);
	if (!Number.isFinite(first) || !Number.isFinite(last) || first < 0 || last <= first) return null;

	return last - first;
}
