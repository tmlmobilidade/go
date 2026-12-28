/* * */

import { GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { type GtfsHitouchShapesExt } from '../../../gtfs-types/shapes-ext/shapes-ext.js';
import { type OperationPostersV1Context } from '../../context/type.js';
import { yieldToEventLoop } from '../../../utils/yield-to-event-loop.js';

/* * */

export async function exportShapesExtFile(stepsContext: OperationPostersV1Context, sqlTables: GtfsStrictV30SQLTables, shapeExtensions: ReadonlyMap<string, GtfsHitouchShapesExt>) {
	//

	//
	// Write one extension per exported pattern, in shape order
	// The main pattern still needs sequence/priority even though its note is blank.

	let exportedRows = 0;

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

	Logger.info({ message: `Exported ${exportedRows} rows in shapesExt.txt with pattern ordering and notes.` });
}
