/* * */

import { type PatternsDetailPathItem } from '@tmlmobilidade/go-offer-pckg-types';
import { type Position } from 'geojson';

/* * */

function mergeLegGeometries(legs: { geometry: [number, number][] }[]): Position[] {
	const geometry: [number, number][] = [];

	for (const leg of legs) {
		if (!leg.geometry.length) continue;
		if (geometry.length) geometry.push(...leg.geometry.slice(1));
		else geometry.push(...leg.geometry);
	}

	return geometry;
}

export function buildShapeEditorRouteLineCoordinates(
	path: PatternsDetailPathItem[],
	routeGeometry?: [number, number][] | null,
	shapeLegs?: { geometry: [number, number][] }[] | null,
): Position[] {
	if (routeGeometry && routeGeometry.length >= 2) return routeGeometry;

	if (shapeLegs?.length) {
		const merged = mergeLegGeometries(shapeLegs);
		if (merged.length >= 2) return merged;
	}

	const stopCoordinates = path
		.filter((item): item is PatternsDetailPathItem & { stop: NonNullable<PatternsDetailPathItem['stop']> } => Boolean(item.stop))
		.map(item => [item.stop.longitude, item.stop.latitude] satisfies Position);

	return stopCoordinates.length >= 2 ? stopCoordinates : [];
}