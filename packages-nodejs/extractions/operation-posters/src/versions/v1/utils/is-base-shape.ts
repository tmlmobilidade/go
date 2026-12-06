/* * */

/**
 * Check if a shape is the base shape for a route.
 * @param shapeId - The shape ID to check.
 * @param routeId - The route ID to check.
 * @returns True if the shape is the base shape for the route, false otherwise.
 */
export function isBaseShape(shapeId: string, routeId: string): boolean {
	//

	//
	// Check if the shape is the base shape for the route

	return shapeId === `${routeId}_0` || shapeId.startsWith(`${routeId}_0_`);
}
