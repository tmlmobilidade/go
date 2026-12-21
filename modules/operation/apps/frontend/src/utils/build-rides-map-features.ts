/* * */

import { getBaseGeoJsonFeatureCollection } from '@tmlmobilidade/geo';
import { type ControllerRidesListItem, RIDES_MAP_POSITION_MAX_AGE_MS, type RidesMapPosition, type RidesMapShape, type RidesMapStop } from '@tmlmobilidade/go-operation-pckg-types';
import { fromEncodedPolylineToGeoJsonLineString } from '@tmlmobilidade/go-utils-geo';

import { type ScheduledRide } from '../components/rides/list/rides-map-schedules';

/* * */

export const SHAPES_LAYER = 'rides-scheduled-shapes';
export const STOPS_LAYER = 'rides-scheduled-stops';
export const VEHICLES_LAYER = 'rides-running-vehicles';
export const CLUSTERS_LAYER = 'rides-vehicle-clusters';
export const VEHICLE_LABELS_LAYER = 'rides-vehicle-labels';

/* * */

interface RidesMapProperties {
	color: string
}

interface VehicleProperties extends RidesMapProperties {
	bearing: null | number
	rideId: string
	route: string
	textColor: string
	vehicle: string
}

export interface RidesMapRecord extends RidesMapProperties {
	ride: ControllerRidesListItem
	stop?: RidesMapStop
}

type Bounds = [number, number, number, number];

/* * */

function extendBounds(bounds: Bounds, lon: number, lat: number) {
	bounds[0] = Math.min(bounds[0], lon);
	bounds[1] = Math.min(bounds[1], lat);
	bounds[2] = Math.max(bounds[2], lon);
	bounds[3] = Math.max(bounds[3], lat);
}

/* * */

/** Decode shared shapes and group stop visits only when the scheduled rides change. */
export function buildRidesMapSchedule(scheduledRides: ScheduledRide[]) {
	//

	const bounds: Bounds = [Infinity, Infinity, -Infinity, -Infinity];
	const shapes = getBaseGeoJsonFeatureCollection<GeoJSON.LineString, RidesMapProperties>();
	const stops = getBaseGeoJsonFeatureCollection<GeoJSON.Point, RidesMapProperties>();
	const paths = new Map<string, { byColor: Map<string, RidesMapRecord[]>, encoded: RidesMapShape['shape_polyline'] }>();
	const stopRecords = new Map<string, RidesMapRecord[]>();
	let scheduleCount = 0;
	let invalidShape = false;

	//
	// A. Draw a shared path or stop once per route color. Keep all the rides
	// that use it so the schedule popup can list every departure.

	for (const { color, ride, shape, stops: visits } of scheduledRides) {
		if (shape) {
			let path = paths.get(shape._id);
			if (!path) {
				path = { byColor: new Map(), encoded: shape.shape_polyline };
				paths.set(shape._id, path);
			}
			const departures = path.byColor.get(color);
			if (departures) departures.push({ color, ride });
			else path.byColor.set(color, [{ color, ride }]);
		}

		for (const stop of visits) {
			const key = `${stop.stop_lon},${stop.stop_lat},${color}`;
			const arrivals = stopRecords.get(key);
			if (arrivals) {
				arrivals.push({ color, ride, stop });
				continue;
			}

			// Feature IDs index the popup records in the same insertion order.
			stopRecords.set(key, [{ color, ride, stop }]);
			extendBounds(bounds, stop.stop_lon, stop.stop_lat);
			stops.features.push({
				geometry: { coordinates: [stop.stop_lon, stop.stop_lat], type: 'Point' },
				id: stops.features.length,
				properties: { color },
				type: 'Feature',
			});
		}

		if (visits.length || shape) scheduleCount++;
	}

	//
	// B. Decode each distinct scheduled path once across the batches.

	const departuresByShape: RidesMapRecord[][] = [];
	for (const { byColor, encoded } of paths.values()) {
		if (!encoded) continue;

		let geometry: GeoJSON.LineString;
		try {
			geometry = fromEncodedPolylineToGeoJsonLineString(encoded);
		} catch {
			// A damaged shape must not hide the stops, vehicles or other routes.
			invalidShape = true;
			continue;
		}
		for (const [lon, lat] of geometry.coordinates) extendBounds(bounds, lon, lat);

		for (const [color, departures] of byColor) {
			shapes.features.push({ geometry, id: departuresByShape.length, properties: { color }, type: 'Feature' });
			departuresByShape.push(departures);
		}
	}

	return {
		bounds,
		invalidShape,
		records: {
			[SHAPES_LAYER]: departuresByShape,
			[STOPS_LAYER]: [...stopRecords.values()],
		},
		scheduleCount,
		scheduledRides,
		shapes,
		stops,
	};
}

/* * */

/** Refresh only the latest vehicle positions and the running route highlights. */
export function buildRidesMapFeatures(
	schedule: ReturnType<typeof buildRidesMapSchedule>,
	positions: Map<string, RidesMapPosition[]>,
	rides: ControllerRidesListItem[],
	timestamp: null | number,
) {
	//

	//
	// A. Read status from the current list. A ride can start or finish while
	// its scheduled geometry stays in the cache.

	const runningIds = new Set(rides.filter(ride => ride.operational_status === 'running').map(ride => ride._id));
	const runningShapes: number[] = [];
	schedule.records[SHAPES_LAYER].forEach((departures, id) => {
		if (departures.some(({ ride }) => runningIds.has(ride._id))) runningShapes.push(id);
	});

	//
	// B. A vehicle can change trips between polls. Keep its newest fix and the
	// corresponding ride ID together, even across separate request batches.

	const latest = new Map<string, { item: ScheduledRide, position: RidesMapPosition }>();

	for (const item of schedule.scheduledRides) {
		const { ride } = item;
		if (!timestamp || !runningIds.has(ride._id)) continue;

		for (const position of positions.get(ride._id) ?? []) {
			const createdAt = Number(position.created_at);
			if (createdAt < timestamp - RIDES_MAP_POSITION_MAX_AGE_MS) continue;

			const key = JSON.stringify([ride.agency_id, position.vehicle_id]);
			const previous = latest.get(key);
			if (previous && Number(previous.position.created_at) >= createdAt) continue;
			latest.set(key, { item, position });
		}
	}

	//
	// C. Extend a copy of the scheduled bounds so old positions drop out
	// when a vehicle moves or leaves service.

	const bounds: Bounds = [...schedule.bounds];
	const vehicles = getBaseGeoJsonFeatureCollection<GeoJSON.Point, VehicleProperties>();
	for (const { item, position } of latest.values()) {
		const { bearing, latitude, longitude, vehicle_id: vehicle } = position;
		extendBounds(bounds, longitude, latitude);
		vehicles.features.push({
			geometry: { coordinates: [longitude, latitude], type: 'Point' },
			properties: { bearing, color: item.color, rideId: item.ride._id, route: item.route, textColor: item.textColor, vehicle },
			type: 'Feature',
		});
	}

	return {
		bounds: Number.isFinite(bounds[0]) ? bounds : null,
		invalidShape: schedule.invalidShape,
		runningShapes,
		scheduleCount: schedule.scheduleCount,
		shapes: schedule.shapes,
		stops: schedule.stops,
		vehicles,
	};
}

export type RidesMapFeatures = ReturnType<typeof buildRidesMapFeatures>;
