/* * */

import { type GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchShapesExt } from '../../../gtfs-types/shapes-ext/shapes-ext.js';
import { GtfsHitouchShapesSchema } from '../../../gtfs-types/shapes/shapes.js';
import { type OperationPostersV1Context } from '../../context/type.js';
import { isBaseShape } from '../utils/is-base-shape.js';
import { normalizeRouteId } from '../utils/normalize-route-id.js';

/* * */

export async function exportShapesAndExtFile(stepsContext: OperationPostersV1Context, sqlTables: GtfsStrictV30SQLTables) {
	//

	//
	// Initialize the shape extensions

	const shapeExtensions = new Map<string, GtfsHitouchShapesExt>();

	//
	// Group trips by poster route and direction

	const groups = new Map<string, { routeId: string, shapeIds: Set<string> }>();
	for (const trip of sqlTables.trips.all()) {
		const routeId = normalizeRouteId(trip.route_id);
		const key = JSON.stringify([routeId, trip.direction_id]);
		let group = groups.get(key);
		if (!group) {
			group = { routeId, shapeIds: new Set() };
			groups.set(key, group);
		}
		group.shapeIds.add(trip.shape_id);
	}

	//
	// Order each group's patterns and build one extension per shape

	for (const { routeId, shapeIds } of groups.values()) {
		//
		// Place every _0 shape first, followed by the remaining distinct variants

		const orderedShapes = [...shapeIds].sort((a, b) =>
			Number(isBaseShape(b, routeId)) - Number(isBaseShape(a, routeId)) || a.localeCompare(b, undefined, { numeric: true }));

		//
		// Assign sequence, priority and the variant note

		for (const [index, shapeId] of orderedShapes.entries()) {
			const sequence = index + 1;
			const isBase = isBaseShape(shapeId, routeId);
			const existing = shapeExtensions.get(shapeId);
			if (existing && existing.sequence_number !== sequence) throw new Error(`Shape ${shapeId} has conflicting variant orders.`);
			shapeExtensions.set(shapeId, {
				direction_description: '',
				note: isBase ? '' : `Corresponde a outro percurso da linha ${routeId}`,
				priority_number: isBase ? 1 : 2,
				sequence_number: sequence,
				shape_id: shapeId,
				via_text: '',
			});
		}
	}

	Logger.info({ message: `Built ${shapeExtensions.size} shape extensions.` });

	//
	// Export the shapes

	for (const shapeData of sqlTables.shapes.all('ORDER BY shape_id ASC, CAST(shape_pt_sequence AS INTEGER) ASC')) {
		//
		// Validate the shape data

		if (!shapeExtensions.has(shapeData.shape_id)) continue;
		const data = GtfsHitouchShapesSchema.parse({
			...shapeData,
			shape_dist_traveled: Number(shapeData.shape_dist_traveled ?? undefined),
			shape_pt_lat: Number(shapeData.shape_pt_lat ?? undefined),
			shape_pt_lon: Number(shapeData.shape_pt_lon ?? undefined),
			shape_pt_sequence: Number(shapeData.shape_pt_sequence ?? undefined),
		});

		//
		// Write the shape data

		await stepsContext.step_2.writers.shapes.write(data);
	}

	//
	// Flush shapes.txt

	await stepsContext.step_2.writers.shapes.flush();

	Logger.info({ message: 'Exported shapes.txt file.' });

	//
	// Export the shapes extensions

	for (const { shape_id: shapeId } of sqlTables.shapes.query<{ shape_id: string }>('SELECT DISTINCT shape_id FROM shapes ORDER BY shape_id ASC')) {
		//
		// Get the shape extension

		const extension = shapeExtensions.get(shapeId);
		if (!extension) continue;

		//
		// Write the shape extension

		await stepsContext.step_2.writers.shapes_ext.write(extension);
	}

	//
	// Flush shapesExt.txt

	await stepsContext.step_2.writers.shapes_ext.flush();

	Logger.info({ message: 'Exported shapesExt.txt file.' });
}
