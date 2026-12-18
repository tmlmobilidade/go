/* * */

import { GtfsShapesSchema } from '@tmlmobilidade/go-types-gtfs';
import { type GtfsSQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { distance } from '@turf/distance';

/* * */

/** The coordinates of one point of shapes.txt, as stored by the importer. */
interface ShapePoint {
	shape_pt_lat: null | number | string
	shape_pt_lon: null | number | string
}

/** Validates and converts the coordinates of a shape point to numbers. */
const ShapeCoordinatesSchema = GtfsShapesSchema.pick({ shape_pt_lat: true, shape_pt_lon: true });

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
export function calculateShapeDistance(shapes: GtfsSQLTables['shapes'], shapeId: string, tripId: string): null | number {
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
