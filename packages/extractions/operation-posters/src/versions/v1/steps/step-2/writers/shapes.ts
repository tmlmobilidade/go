/* * */

import { GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { GtfsHitouchShapesSchema } from '../../../gtfs-types/shapes/shapes.js';
import { type OperationPostersV1Context } from '../../context/type.js';
import { buildShapeExtensions } from '../utils/build-shape-extensions.js';
import { yieldToEventLoop } from '../utils/yield-to-event-loop.js';

/* * */

export async function exportShapesFile(stepsContext: OperationPostersV1Context, sqlTables: GtfsStrictV30SQLTables) {
	//

	//
	// Write geometry for patterns referenced by the rebuilt trips

	let exportedRows = 0;

	//
	// Build shape extensions

	const shapeExtensions = buildShapeExtensions(sqlTables.trips.all());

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
		await yieldToEventLoop(++exportedRows);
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
		await yieldToEventLoop(++exportedRows);
	}

	//
	// Flush shapesExt.txt

	await stepsContext.step_2.writers.shapes_ext.flush();

	Logger.info({ message: 'Exported shapesExt.txt file.' });
}
