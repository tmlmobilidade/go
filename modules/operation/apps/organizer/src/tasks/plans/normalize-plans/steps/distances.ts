/* * */

import { type GtfsStrictV30Shapes } from '@tmlmobilidade/go-types-gtfs-strict';
import { distance, lineString, nearestPointOnLine, point } from '@turf/turf';

/* * */

export interface NormalizedShape {
	line: ReturnType<typeof lineString>
	points: GtfsStrictV30Shapes[]
}

/**
 * Recalculates a shape's cumulative distance in metres and creates its Turf line.
 */
export function normalizeShapeDistances(shapePoints: GtfsStrictV30Shapes[]): NormalizedShape {
	const sortedShapePoints = [...shapePoints].sort((a, b) => a.shape_pt_sequence - b.shape_pt_sequence);

	if (sortedShapePoints.length < 2) {
		throw new Error(`Shape "${shapePoints[0]?.shape_id ?? 'unknown'}" must contain at least two points.`);
	}

	let cumulativeDistance = 0;

	const normalizedShapePoints = sortedShapePoints.map((shapePoint, index) => {
		if (index > 0) {
			const previousPoint = sortedShapePoints[index - 1];
			cumulativeDistance += distance(
				point(toValidCoordinates(previousPoint.shape_pt_lon, previousPoint.shape_pt_lat, shapePoint.shape_id)),
				point(toValidCoordinates(shapePoint.shape_pt_lon, shapePoint.shape_pt_lat, shapePoint.shape_id)),
				{ units: 'meters' },
			);
		}

		return {
			...shapePoint,
			shape_dist_traveled: cumulativeDistance,
		};
	});

	const coordinates = normalizedShapePoints.map(shapePoint =>
		toValidCoordinates(shapePoint.shape_pt_lon, shapePoint.shape_pt_lat, shapePoint.shape_id));
	const line = lineString(coordinates);

	return {
		line,
		points: normalizedShapePoints,
	};
}

/**
 * Returns the distance along a shape to the nearest point to the supplied coordinate.
 */
export function getShapeDistanceAtCoordinate(
	shapeLine: ReturnType<typeof lineString>,
	coordinates: [number, number],
	identifier = 'stop',
): number {
	return nearestPointOnLine(shapeLine, point(toValidCoordinates(coordinates[0], coordinates[1], identifier)), { units: 'meters' }).properties.location;
}

function toValidCoordinates(longitude: number | string, latitude: number | string, identifier: string): [number, number] {
	const numericLongitude = Number(longitude);
	const numericLatitude = Number(latitude);

	if (
		!Number.isFinite(numericLongitude)
		|| !Number.isFinite(numericLatitude)
		|| numericLongitude < -180
		|| numericLongitude > 180
		|| numericLatitude < -90
		|| numericLatitude > 90
	) {
		throw new Error(`Invalid coordinates for "${identifier}".`);
	}

	return [numericLongitude, numericLatitude];
}
