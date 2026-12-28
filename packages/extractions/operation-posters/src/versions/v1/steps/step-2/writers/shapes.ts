/* * */

import { GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchShapesExt } from '../../../gtfs-types/shapes-ext/shapes-ext.js';
import { GtfsHitouchShapesSchema } from '../../../gtfs-types/shapes/shapes.js';
import { type OperationPostersV1Context } from '../../context/type.js';
import { yieldToEventLoop } from '../../../utils/yield-to-event-loop.js';

/* * */

export async function exportShapesFile(stepsContext: OperationPostersV1Context, sqlTables: GtfsStrictV30SQLTables, shapeExtensions: ReadonlyMap<string, GtfsHitouchShapesExt>) {
	//

	//
	// Write geometry for patterns referenced by the rebuilt trips

	let exportedRows = 0;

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
}
