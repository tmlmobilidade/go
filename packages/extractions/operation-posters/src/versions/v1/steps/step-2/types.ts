/* * */

/**
 * Timeout for the ZIP creation.
 * */
export const ZIP_TIMEOUT_MS = 2 * 60_000; // 2 minutes

/**
 * A stop canvas group configuration.
 * */
export interface StopCanvasGroup {
	directions: Set<number>
	routes: Set<string>
	stopCount: number
}

/**
 * A stop route direction configuration.
 * */
export interface StopRouteDirection {
	direction_id: number
	route_id: string
	stop_count: number
	stop_id: string
}
