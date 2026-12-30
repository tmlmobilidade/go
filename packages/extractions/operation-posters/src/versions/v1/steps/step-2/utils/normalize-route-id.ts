/* * */

/**
 * Normalize a route ID by removing the trailing numeric variant suffix.
 *
 * @param routeId - The route ID to normalize.
 * @returns The normalized route ID.
 */
export function normalizeRouteId(routeId: string): string {
	//

	//
	// If the route ID does not end with a numeric variant suffix, return it as is

	if (!routeId.includes('_')) return routeId;

	//
	// Remove the numeric variant suffix from the source route ID

	return routeId.replace(/_\d+$/, '');
}
