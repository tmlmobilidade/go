/* * */

import { type GtfsStrictV30SQLTables } from '@tmlmobilidade/go-utils-import-gtfs';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { GtfsHitouchShapesExtSchema } from '../../../gtfs-types/shapes-ext/shapes-ext.js';
import { type OperationPostersV1Context } from '../../context/type.js';

/* * */

export async function exportShapesExtFile(stepsContext: OperationPostersV1Context, sqlTables: GtfsStrictV30SQLTables) {
	//

	//
	// Initialize maps

	const groups = new Map<string, { isBase: boolean, routeShortName: string, shapeId: string }[]>();
	const variants = new Map<string, { routeShortName: string, sequence: number }>();

	//
	// Create query to get the trip shapes

	const tripShapes = sqlTables.trips.query<{ direction_id: string, route_short_name: string, shape_id: string }>(
		`SELECT DISTINCT routes.route_short_name, trips.direction_id, trips.shape_id
		FROM trips
		JOIN routes ON routes.route_id = trips.route_id
		WHERE trips.shape_id IN (SELECT shape_id FROM shapes)`,
	);

	//
	// Group the trip shapes by line and direction

	for (const { direction_id: directionId, route_short_name: routeShortName, shape_id: shapeId } of tripShapes) {
		// Step 1 prefixes shape IDs with [plan][agency].
		const localId = shapeId.slice(shapeId.lastIndexOf(']') + 1);
		// Base shapes are identified by their route short name and direction ID.
		const isBase = localId === `${routeShortName}_0` || localId.startsWith(`${routeShortName}_0_`);
		// Group the shapes by line and direction.
		const key = JSON.stringify([routeShortName, directionId]);
		// Get the group or create a new one.
		const group = groups.get(key) ?? [];
		// Add the shape to the group.
		group.push({ isBase, routeShortName, shapeId });
		groups.set(key, group);
	}

	//
	// Base shapes count towards the sequence but only variants need a message

	for (const group of groups.values()) {
		group.sort((a, b) => Number(b.isBase) - Number(a.isBase) || a.shapeId.localeCompare(b.shapeId, undefined, { numeric: true }));

		for (const [index, { isBase, routeShortName, shapeId }] of group.entries()) {
			if (isBase) continue;

			const sequence = index + 1;
			const existing = variants.get(shapeId);
			if (existing && existing.sequence !== sequence) throw new Error(`Shape ${shapeId} has conflicting variant orders.`);

			variants.set(shapeId, { routeShortName, sequence });
		}
	}

	//
	// Export the variant messages in the same order as shapes.txt

	for (const shapeId of [...variants.keys()].sort()) {
		const variant = variants.get(shapeId);
		if (!variant) continue;

		//
		// Validate the shape extension

		const data = GtfsHitouchShapesExtSchema.parse({
			direction_description: '',
			note: `Corresponde a outro percurso da linha ${variant.routeShortName}`,
			priority_number: 2,
			sequence_number: variant.sequence,
			shape_id: shapeId,
			via_text: '',
		});

		//
		// Write the shape extension

		await stepsContext.step_2.writers.shapes_ext.write(data);
	}

	//
	// Flush the shape extensions file

	await stepsContext.step_2.writers.shapes_ext.flush();

	Logger.info({ message: 'Exported shapesExt.txt file.' });
}
