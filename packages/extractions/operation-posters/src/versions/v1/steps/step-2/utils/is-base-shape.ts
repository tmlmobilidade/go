/* * */

/** Base shapes use the route's _0 suffix, optionally followed by a pattern ID. */
export function isBaseShape(shapeId: string, routeId: string): boolean {
	//

	//
	// Check if the shape ID is the base shape

	return shapeId === `${routeId}_0` || shapeId.startsWith(`${routeId}_0_`);
}
