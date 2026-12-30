/* * */

import { type GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchShapesExt } from '../../../gtfs-types/shapes-ext/shapes-ext.js';
import { GtfsHitouchShapesSchema } from '../../../gtfs-types/shapes/shapes.js';
import { type OperationPostersV1Context } from '../../context/type.js';

/* * */

export async function exportShapesAndExtFile(stepsContext: OperationPostersV1Context, sqlTables: GtfsStrictV30SQLTables) {
	//

	//
	// Initialize the shape extensions

	const shapeExtensions = new Map<string, GtfsHitouchShapesExt>();

	//
	// Initialize the shape groups for each line and direction

	const shapeGroups = new Map<string, { routeShortName: string, shapeIds: string[] }>();

	//
	// Get the distinct shapes used by trips

	const tripShapes = sqlTables.trips.query<{ direction_id: string, route_short_name: string, shape_id: string }>(
		`SELECT DISTINCT routes.route_short_name, trips.direction_id, trips.shape_id
		FROM trips
		JOIN routes ON routes.route_id = trips.route_id`,
	);

	//
	// Group route variants by short name and direction

	for (const tripShape of tripShapes) {
		const key = JSON.stringify([tripShape.route_short_name, tripShape.direction_id]);
		let group = shapeGroups.get(key);

		if (!group) {
			group = { routeShortName: tripShape.route_short_name, shapeIds: [] };
			shapeGroups.set(key, group);
		}

		group.shapeIds.push(tripShape.shape_id);
	}

	//
	// Build one extension per shape

	for (const { routeShortName, shapeIds } of shapeGroups.values()) {
		//
		// Base shapes may include a pattern ID after the _0 suffix

		const baseShapeId = `${routeShortName}_0`;
		const isBaseShape = (shapeId: string) => shapeId === baseShapeId || shapeId.startsWith(`${baseShapeId}_`);

		//
		// Place base shapes first, then order variants numerically

		shapeIds.sort((a, b) => {
			const baseOrder = Number(isBaseShape(b)) - Number(isBaseShape(a));
			return baseOrder || a.localeCompare(b, undefined, { numeric: true });
		});

		for (const [index, shapeId] of shapeIds.entries()) {
			//
			// A shape shared by multiple groups must have the same sequence

			const sequence = index + 1;
			const existing = shapeExtensions.get(shapeId);

			if (existing && existing.sequence_number !== sequence) throw new Error(`Shape ${shapeId} has conflicting variant orders.`);

			//
			// Assign the priority and note for the shape

			const isBase = isBaseShape(shapeId);

			shapeExtensions.set(shapeId, {
				direction_description: '',
				note: isBase ? '' : `Corresponde a outro percurso da linha ${routeShortName}`,
				priority_number: isBase ? 1 : 2,
				sequence_number: sequence,
				shape_id: shapeId,
				via_text: '',
			});
		}
	}

	Logger.info({ message: `Built ${shapeExtensions.size} shape extensions.` });

	//
	// Export the shape points used by trips

	for (const shapeData of sqlTables.shapes.all('ORDER BY shape_id ASC, CAST(shape_pt_sequence AS INTEGER) ASC')) {
		if (!shapeExtensions.has(shapeData.shape_id)) continue;

		//
		// Validate the shape data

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
	// Flush the shapes file

	await stepsContext.step_2.writers.shapes.flush();

	Logger.info({ message: 'Exported shapes.txt file.' });

	//
	// Get the distinct shape IDs in the same order as shapes.txt

	const shapes = sqlTables.shapes.query<{ shape_id: string }>(
		`SELECT DISTINCT shape_id
		FROM shapes
		ORDER BY shape_id ASC`,
	);

	//
	// Export the shape extensions

	for (const shape of shapes) {
		const extension = shapeExtensions.get(shape.shape_id);
		if (!extension) continue;

		//
		// Write the shape extension

		await stepsContext.step_2.writers.shapes_ext.write(extension);
	}

	//
	// Flush the shape extensions file

	await stepsContext.step_2.writers.shapes_ext.flush();

	Logger.info({ message: 'Exported shapesExt.txt file.' });
}
