/* * */

import { type GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { GtfsHitouchShapesSchema } from '../../../gtfs-types/shapes/shapes.js';
import { type OperationPostersV1Context } from '../../context/type.js';

/* * */

export async function exportShapesFile(stepsContext: OperationPostersV1Context, sqlTables: GtfsStrictV30SQLTables) {
	//

	//
	// Export the shapes

	for await (const shapeData of sqlTables.shapes.stream('ORDER BY shape_id ASC, CAST(shape_pt_sequence AS INTEGER) ASC')) {
		//
		// Validate the shape data

		const data = GtfsHitouchShapesSchema.parse({
			shape_dist_traveled: Number(shapeData.shape_dist_traveled ?? undefined),
			shape_id: shapeData.shape_id,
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
}
