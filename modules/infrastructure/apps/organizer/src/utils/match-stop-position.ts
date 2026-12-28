/* * */

import { type GeoJson2dPosition, METERS_PER_DEGREE } from '@tmlmobilidade/go-types-geo';
import { type Stop, StopPositionSchema } from '@tmlmobilidade/go-types-infrastructure';
import { getDistanceBetweenPositions } from '@tmlmobilidade/go-utils-geo';

import { type OsmMember, type OsmTransitObject } from './osm-extract.js';

/* * */

export type StopForMatching = Pick<Stop, '_id' | 'latitude' | 'legacy_id' | 'legacy_ids' | 'longitude' | 'name' | 'short_name'>;

type OsmPoint = OsmTransitObject & { position: GeoJson2dPosition };
type SpatialIndex<T> = Map<string, { point: OsmPoint, value: T }[]>;

interface OsmPlatform {
	names: Set<string>
	point: OsmPoint
	positions: Map<OsmPoint, Set<string>>
	refs: Set<string>
}

/* * */

const GRID_CELL_DEGREES = 0.001;
// Check each side of the match separately. Coordinate-only matches need a much tighter radius.
const MAX_PLATFORM_DISTANCE_METERS = 35;
const MAX_POSITION_DISTANCE_METERS = 50;
const MAX_UNCORROBORATED_DISTANCE_METERS = 5;
const STOP_ROLES = new Set(['stop', 'stop_entry_only', 'stop_exit_only']);
const PLATFORM_ROLES = new Set(['platform', 'platform_entry_only', 'platform_exit_only']);

function isPoint(object: OsmTransitObject): object is OsmPoint {
	return object.id.startsWith('n') && object.position !== undefined;
}

function isPlatform(object: OsmTransitObject) {
	return object.tags.get('public_transport') === 'platform' || object.tags.get('highway') === 'bus_stop';
}

function isBusPlatform(object: OsmTransitObject) {
	return object.tags.get('bus') === 'yes' || object.tags.get('highway') === 'bus_stop';
}

function splitRefs(value: string | undefined) {
	return value?.split(';').map(part => part.trim()).filter(Boolean) ?? [];
}

function normalizedNames(...names: (string | undefined)[]) {
	return new Set(names.map(name => name?.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()).filter((name): name is string => !!name));
}

function gridCell(degrees: number) {
	return Math.floor(degrees / GRID_CELL_DEGREES);
}

function addToIndex<T>(index: SpatialIndex<T>, point: OsmPoint, value: T) {
	const [longitude, latitude] = point.position;
	const key = `${gridCell(longitude)}:${gridCell(latitude)}`;
	const entries = index.get(key) ?? [];
	entries.push({ point, value });
	index.set(key, entries);
}

function findNearby<T>(index: SpatialIndex<T>, position: GeoJson2dPosition, radiusMeters: number) {
	// Use a bounding box to select nearby grid cells, then check the distance in meters.
	const [longitude, latitude] = position;
	const latitudeRadius = radiusMeters / METERS_PER_DEGREE;
	const maxLatitude = Math.min(90, Math.abs(latitude) + latitudeRadius);
	const longitudeRadius = Math.min(180, latitudeRadius / Math.cos(maxLatitude * Math.PI / 180));
	const nearby: { distance: number, value: T }[] = [];

	for (let x = gridCell(Math.max(-180, longitude - longitudeRadius)); x <= gridCell(Math.min(180, longitude + longitudeRadius)); x++) {
		for (let y = gridCell(latitude - latitudeRadius); y <= gridCell(latitude + latitudeRadius); y++) {
			for (const { point, value } of index.get(`${x}:${y}`) ?? []) {
				const distance = getDistanceBetweenPositions(position, point.position);
				if (distance <= radiusMeters) nearby.push({ distance, value });
			}
		}
	}
	return nearby;
}

function stopAreaPair(relation: OsmTransitObject, objects: Map<string, OsmTransitObject>) {
	// A stop area can contain several platforms or directions. Use it as a pair only when
	// it identifies exactly one platform and one stopping position.
	const stops = relation.members.filter(member => STOP_ROLES.has(member.role) || (!member.role && objects.get(member.id)?.tags.get('public_transport') === 'stop_position'));
	const platforms = relation.members.filter((member) => {
		const object = objects.get(member.id);
		return PLATFORM_ROLES.has(member.role) || (!member.role && object && isPlatform(object));
	});
	return stops.length === 1 && platforms.length === 1 ? [[stops[0], platforms[0]]] : [];
}

function* routePairs(members: OsmMember[]) {
	// In a PTv2 route the stopping position immediately precedes its platform.
	// The roles must agree on whether boarding, alighting, or both are allowed.
	for (let index = 1; index < members.length; index++) {
		const [stop, platform] = [members[index - 1], members[index]];
		if (STOP_ROLES.has(stop.role) && PLATFORM_ROLES.has(platform.role) && stop.role.slice(4) === platform.role.slice(8)) {
			yield [stop, platform];
		}
	}
}

/**
 * Resolves platform-to-position links from bus routes and stop areas, then
 * indexes the points so each GO stop needs only a local search.
 */
export async function buildStopPositionIndex(input: AsyncIterable<OsmTransitObject>) {
	const objects = new Map<string, OsmTransitObject>();
	const busRoutePlatformIds = new Set<string>();
	const busRouteStopIds = new Set<string>();
	const mappedPairs: { platformId: string, relationId: string, stopId: string }[] = [];
	const stopAreas: OsmTransitObject[] = [];
	const platforms = new Map<string, OsmPlatform>();
	const busPlatforms = new Set<OsmPlatform>();
	const busPositions = new Set<OsmPoint>();

	//
	// Collect the transit objects and retain only the needed route members.

	for await (const object of input) {
		if (object.id.startsWith('r') && object.tags.get('route') === 'bus') {
			// Retain the stop associations and release the full route's list of street ways.
			for (const member of object.members) {
				if (PLATFORM_ROLES.has(member.role)) busRoutePlatformIds.add(member.id);
				if (STOP_ROLES.has(member.role)) busRouteStopIds.add(member.id);
			}
			for (const [stop, platform] of routePairs(object.members)) {
				mappedPairs.push({ platformId: platform.id, relationId: object.id, stopId: stop.id });
			}
			continue;
		}
		if (object.id.startsWith('r') && object.tags.get('public_transport') === 'stop_area') {
			stopAreas.push(object);
			continue;
		}
		objects.set(object.id, object);
		if (!isPoint(object) || object.tags.get('bus') === 'no') continue;
		if (isPlatform(object)) {
			const platform = {
				names: normalizedNames(object.tags.get('name'), object.tags.get('short_name'), object.tags.get('official_name')),
				point: object,
				positions: new Map<OsmPoint, Set<string>>(),
				refs: new Set(splitRefs(object.tags.get('ref'))),
			};
			platforms.set(object.id, platform);
			if (isBusPlatform(object)) busPlatforms.add(platform);
		}
		if (object.tags.get('public_transport') === 'stop_position' && object.tags.get('bus') === 'yes') busPositions.add(object);
	}

	// Establish bus membership before processing stop areas, regardless of relation order.
	for (const id of busRoutePlatformIds) {
		const platform = platforms.get(id);
		if (platform) busPlatforms.add(platform);
	}
	for (const id of busRouteStopIds) {
		const point = objects.get(id);
		if (point && isPoint(point) && point.tags.get('public_transport') === 'stop_position' && point.tags.get('bus') !== 'no') busPositions.add(point);
	}

	// Check stop-area membership before adding associations sourced from other stop areas.
	for (const area of stopAreas) {
		for (const [stopMember, platformMember] of stopAreaPair(area, objects)) {
			const platform = platforms.get(platformMember.id);
			const position = objects.get(stopMember.id);
			const hasBusPlatform = platform && busPlatforms.has(platform);
			const hasBusPosition = position && isPoint(position) && busPositions.has(position);
			if (area.tags.get('bus') === 'yes' || hasBusPlatform || hasBusPosition) {
				mappedPairs.push({ platformId: platformMember.id, relationId: area.id, stopId: stopMember.id });
			}
		}
	}

	//
	// Check that each mapped pair is plausible and keep the relations that support it.

	for (const { platformId, relationId, stopId } of mappedPairs) {
		const platform = platforms.get(platformId);
		const position = objects.get(stopId);
		if (!platform || !position || !isPoint(position) || position.tags.get('public_transport') !== 'stop_position') continue;
		if (position.tags.get('bus') === 'no') continue;
		if (getDistanceBetweenPositions(platform.point.position, position.position) > MAX_PLATFORM_DISTANCE_METERS) continue;

		const positionRefs = splitRefs(position.tags.get('ref'));
		if (platform.refs.size && positionRefs.length && !positionRefs.some(ref => platform.refs.has(ref))) continue;

		const relationIds = platform.positions.get(position) ?? new Set<string>();
		relationIds.add(relationId);
		platform.positions.set(position, relationIds);
		busPlatforms.add(platform);
		busPositions.add(position);
	}

	const platformIndex: SpatialIndex<OsmPlatform> = new Map();
	const positionIndex: SpatialIndex<OsmPoint> = new Map();
	for (const platform of busPlatforms) addToIndex(platformIndex, platform.point, platform);
	for (const point of busPositions) addToIndex(positionIndex, point, point);

	return { platformCount: busPlatforms.size, platformIndex, positionIndex };
}

/**
 * Finds a single supported on-road position for a GO passenger pin.
 * Preserves nearby candidates for review when the evidence is inconclusive.
 */
export function matchStopPosition(stop: StopForMatching, index: Awaited<ReturnType<typeof buildStopPositionIndex>>) {
	//
	// Search near the passenger pin. Prefer an exact reference, then an exact
	// normalized name. Distance alone requires one platform very close to the pin.

	const passengerPosition: GeoJson2dPosition = [stop.longitude, stop.latitude];
	const nearbyPlatforms = findNearby(index.platformIndex, passengerPosition, MAX_PLATFORM_DISTANCE_METERS);
	const legacyRefs = [stop.legacy_id, ...(stop.legacy_ids ?? [])].filter((ref): ref is string => !!ref);
	const refs = [stop._id, ...legacyRefs];
	const names = Array.from(normalizedNames(stop.name, stop.short_name));
	const platformsByRef = nearbyPlatforms.filter(({ value }) => refs.some(ref => value.refs.has(ref)));
	const withoutRefConflict = nearbyPlatforms.filter(({ value }) => !legacyRefs.length || !value.refs.size);
	const platformsByName = withoutRefConflict.filter(({ value }) => names.some(name => value.names.has(name)));

	const identified = platformsByRef.length ? platformsByRef : platformsByName;
	const colocated = nearbyPlatforms.length === 1 && withoutRefConflict.length === 1 && withoutRefConflict[0].distance <= MAX_UNCORROBORATED_DISTANCE_METERS;
	const selected = identified.length || !colocated ? identified : withoutRefConflict;
	const platformIds = (selected.length ? selected : nearbyPlatforms).map(({ value }) => value.point.id);

	//
	// Follow the selected platforms to their mapped on-road positions.
	// Several relations can support the same position, so group candidates by node.

	const candidates = new Map<OsmPoint, Set<string>>();
	let unresolvedPlatform = false;
	for (const { value: platform } of selected) {
		const nearby = Array.from(platform.positions).filter(([position]) => getDistanceBetweenPositions(passengerPosition, position.position) <= MAX_POSITION_DISTANCE_METERS);
		if (!nearby.length) unresolvedPlatform = true;
		for (const [position, relationIds] of nearby) {
			const sources = candidates.get(position) ?? new Set<string>();
			relationIds.forEach(id => sources.add(id));
			candidates.set(position, sources);
		}
	}

	if (!candidates.size) {
		// An unconfirmed nearby point gives reviewers a lead without creating a match.
		const candidateIds = findNearby(index.positionIndex, passengerPosition, MAX_POSITION_DISTANCE_METERS).map(({ value }) => value.id);
		if (candidateIds.length) return { candidateIds, platformIds, status: 'ambiguous' } as const;
		return { platformIds, status: 'unmatched' } as const;
	}

	if (candidates.size > 1 || unresolvedPlatform) {
		return { candidateIds: Array.from(candidates.keys(), point => point.id), platformIds, status: 'ambiguous' } as const;
	}

	const [[point, relations]] = candidates;
	const stopPosition = StopPositionSchema.parse({
		latitude: point.position[1],
		longitude: point.position[0],
		osm_stop_position_id: Number(point.id.slice(1)),
		source: 'osm',
	});
	const matchBy = platformsByRef.length ? 'ref' : platformsByName.length ? 'name' : 'co-location';
	return { matchBy, platformIds, relationIds: Array.from(relations), status: 'proposed', stopPosition } as const;
}
