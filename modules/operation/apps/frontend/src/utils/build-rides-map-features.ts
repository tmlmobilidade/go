/* * */

import { getBaseGeoJsonFeatureCollection } from '@tmlmobilidade/geo';
import { type ControllerRidesListItem, RIDES_MAP_POSITION_MAX_AGE_MS, type RidesMapPosition, type RidesMapShape, type RidesMapStop } from '@tmlmobilidade/go-operation-pckg-types';
import { fromEncodedPolylineToGeoJsonLineString } from '@tmlmobilidade/go-utils-geo';
import { type MapAssetVehicleType } from '@tmlmobilidade/ui';

import { type ScheduledRide } from '../components/rides/list/rides-map-schedules';

/* * */

export const SHAPES_LAYER = 'rides-scheduled-shapes';
export const STOPS_LAYER = 'rides-scheduled-stops';
export const VEHICLES_LAYER = 'rides-running-vehicles';
export const CLUSTERS_LAYER = 'rides-vehicle-clusters';
export const VEHICLE_ICONS_LAYER = 'rides-vehicle-icons';

/* * */

const vehicleIcons = new Map<string, MapAssetVehicleType>([
	['1H6XC', 'map-vehicle-unir-bus'],
	['7NTB1', 'map-vehicle-fertagus-train'],
	['8NDX4', 'map-vehicle-unir-bus'],
	['A2L1N', 'map-vehicle-cmet-bus'],
	['A3H3M', 'map-vehicle-tcb-bus'],
	['BNA17', 'map-vehicle-cmet-bus'],
	['HF16N', 'map-vehicle-mobi-bus'],
	['IA2N9', 'map-vehicle-ml-train'],
	['IA9T6', 'map-vehicle-ccfl-bus'],
	['KB1F6', 'map-vehicle-mts-tram'],
	['KJTOU', 'map-vehicle-unir-bus'],
	['LA77N', 'map-vehicle-cmet-bus'],
	['LTP61', 'map-vehicle-ttsl-boat'],
	['N18KL', 'map-vehicle-cp-train'],
	['OP1VZ', 'map-vehicle-unir-bus'],
	['VZAS3', 'map-vehicle-unir-bus'],
	['YA15B', 'map-vehicle-cmet-bus'],
]);

/* * */

interface RidesMapProperties {
	color: string
}

interface VehicleProperties extends RidesMapProperties {
	bearing: null | number
	icon?: MapAssetVehicleType
	rideId: string
	textColor: string
}

export interface RidesMapRecord extends RidesMapProperties {
	ride: ControllerRidesListItem
	stop?: RidesMapStop
}

type Bounds = [number, number, number, number];

// Partial batches and filter changes reuse the same shape objects.
const decodedShapes = new WeakMap<RidesMapShape, null | { bounds: Bounds, geometry: GeoJSON.LineString }>();

/* * */

function extendBounds(bounds: Bounds, lon: number, lat: number) {
	bounds[0] = Math.min(bounds[0], lon);
	bounds[1] = Math.min(bounds[1], lat);
	bounds[2] = Math.max(bounds[2], lon);
	bounds[3] = Math.max(bounds[3], lat);
}

/* * */

function decodeShape(shape: RidesMapShape) {
	const cached = decodedShapes.get(shape);
	if (cached !== undefined) return cached;

	try {
		const geometry = fromEncodedPolylineToGeoJsonLineString(shape.shape_polyline);
		const bounds: Bounds = [Infinity, Infinity, -Infinity, -Infinity];
		for (const [lon, lat] of geometry.coordinates) extendBounds(bounds, lon, lat);
		const path = { bounds, geometry };
		decodedShapes.set(shape, path);
		return path;
	} catch {
		// A damaged path must not hide stops, vehicles or other routes.
		decodedShapes.set(shape, null);
		return null;
	}
}

/* * */

/** Group shared shapes and stop visits only when the scheduled rides change. */
export function buildRidesMapSchedule(scheduledRides: ScheduledRide[]) {
	//

	const bounds: Bounds = [Infinity, Infinity, -Infinity, -Infinity];
	const shapes = getBaseGeoJsonFeatureCollection<GeoJSON.LineString, RidesMapProperties>();
	const stops = getBaseGeoJsonFeatureCollection<GeoJSON.Point, RidesMapProperties>();
	const paths = new Map<RidesMapShape, Map<string, RidesMapRecord[]>>();
	const stopRecords = new Map<string, RidesMapRecord[]>();
	let scheduleCount = 0;
	let invalidShape = false;

	//
	// A. Draw a shared path or stop once per route color. Keep all the rides
	// that use it so the schedule popup can list every departure.

	for (const { color, ride, shape, stops: visits } of scheduledRides) {
		if (shape) {
			let byColor = paths.get(shape);
			if (!byColor) {
				byColor = new Map();
				paths.set(shape, byColor);
			}
			const departures = byColor.get(color);
			if (departures) departures.push({ color, ride });
			else byColor.set(color, [{ color, ride }]);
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
	// B. Reuse the geometry and bounds across batches and selections.

	const departuresByShape: RidesMapRecord[][] = [];
	for (const [shape, byColor] of paths) {
		if (!shape.shape_polyline) continue;
		const path = decodeShape(shape);
		if (!path) {
			invalidShape = true;
			continue;
		}
		extendBounds(bounds, path.bounds[0], path.bounds[1]);
		extendBounds(bounds, path.bounds[2], path.bounds[3]);

		for (const [color, departures] of byColor) {
			shapes.features.push({ geometry: path.geometry, id: departuresByShape.length, properties: { color }, type: 'Feature' });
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
	// B. GPS events can arrive before the ride status updates. Use the newest
	// recent position for each vehicle across all selected trips and batches.

	const latest = new Map<string, { item: ScheduledRide, position: RidesMapPosition }>();

	for (const item of schedule.scheduledRides) {
		const { ride } = item;
		if (!timestamp) continue;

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
		const { bearing, latitude, longitude } = position;
		const icon = vehicleIcons.get(item.ride.agency_id);
		extendBounds(bounds, longitude, latitude);
		vehicles.features.push({
			geometry: { coordinates: [longitude, latitude], type: 'Point' },
			properties: {
				...(icon && { icon }),
				bearing,
				color: item.color,
				rideId: item.ride._id,
				textColor: item.textColor,
			},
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
