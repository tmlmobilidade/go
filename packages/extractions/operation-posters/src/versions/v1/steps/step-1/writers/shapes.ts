/* * */

import { type GtfsShapes } from '@tmlmobilidade/go-types-gtfs';
import { type Plan } from '@tmlmobilidade/go-types-operation';
import { getQualifiedShapeId } from '@tmlmobilidade/go-utils-gtfs-export';
import { type GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchShapes, GtfsHitouchShapesSchema } from '../../../gtfs-types/shapes/shapes.js';
import { type OperationPostersV1Context } from '../../context/type.js';

/* * */

export async function writeStep1ShapesFile(stepsContext: OperationPostersV1Context, planData: Plan, sqlTables: GtfsStrictV30SQLTables) {
	//

	for await (const shapesItem of sqlTables.shapes.stream('ORDER BY shape_id, shape_pt_sequence ASC')) {
		const shapeData: GtfsShapes = shapesItem;
		const parsedShapesRow: GtfsHitouchShapes = {
			shape_dist_traveled: shapeData.shape_dist_traveled,
			shape_id: getQualifiedShapeId(planData._id, planData.agency_id, shapeData.shape_id),
			shape_pt_lat: shapeData.shape_pt_lat,
			shape_pt_lon: shapeData.shape_pt_lon,
			shape_pt_sequence: shapeData.shape_pt_sequence,
		};
		const validatedShapesRow = GtfsHitouchShapesSchema.parse(parsedShapesRow);
		await stepsContext.step_1.writers.shapes.write(validatedShapesRow);
	}

	await stepsContext.step_1.writers.shapes.flush();

	Logger.info({ message: 'Exported shapes.txt file.' });
}
