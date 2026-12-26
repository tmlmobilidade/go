/* * */

import { lineString, nearestPointOnLine, point } from '@tmlmobilidade/geo';
import { type Position } from 'geojson';

/* * */

export interface GuessStopInsertIndexInput {
	candidate: { latitude: number, longitude: number }
	routeLine: Position[]
	stops: { latitude: number, longitude: number }[]
}

export interface GuessStopInsertIndexResult {
	distanceFromRouteMeters: number
	index: number
}

/* * */

function snapToRoute(routeLine: Position[], longitude: number, latitude: number) {
	const line = lineString(routeLine);
	return nearestPointOnLine(line, point([longitude, latitude]), { units: 'meters' });
}

function distanceAlongRoute(routeLine: Position[], longitude: number, latitude: number): number {
	return snapToRoute(routeLine, longitude, latitude).properties.location ?? 0;
}

function distanceFromRoute(routeLine: Position[], longitude: number, latitude: number): number {
	return snapToRoute(routeLine, longitude, latitude).properties.dist ?? 0;
}

export function guessStopInsertIndex({ candidate, routeLine, stops }: GuessStopInsertIndexInput): GuessStopInsertIndexResult | null {
	if (routeLine.length < 2 || stops.length === 0) return null;

	const distanceFromRouteMeters = distanceFromRoute(routeLine, candidate.longitude, candidate.latitude);
	const candidateAlong = distanceAlongRoute(routeLine, candidate.longitude, candidate.latitude);
	const stopAlong = stops.map(stop => distanceAlongRoute(routeLine, stop.longitude, stop.latitude));

	if (stops.length === 1) {
		return {
			distanceFromRouteMeters,
			index: candidateAlong <= stopAlong[0] ? 0 : 1,
		};
	}

	if (candidateAlong <= stopAlong[0]) {
		return { distanceFromRouteMeters, index: 0 };
	}

	const lastAlong = stopAlong[stopAlong.length - 1];
	if (lastAlong !== undefined && candidateAlong >= lastAlong) {
		return { distanceFromRouteMeters, index: stops.length };
	}

	for (let index = 0; index < stopAlong.length - 1; index++) {
		const segmentStart = stopAlong[index];
		const segmentEnd = stopAlong[index + 1];
		if (segmentStart === undefined || segmentEnd === undefined) continue;
		if (candidateAlong >= segmentStart && candidateAlong <= segmentEnd) {
			return { distanceFromRouteMeters, index: index + 1 };
		}
	}

	for (let index = 0; index < stopAlong.length; index++) {
		const stopDistance = stopAlong[index];
		if (stopDistance !== undefined && stopDistance > candidateAlong) {
			return { distanceFromRouteMeters, index };
		}
	}

	return { distanceFromRouteMeters, index: stops.length };
}