import { PDF_STATUS_POLL_INTERVAL_MS } from '../types/consts.js';

/* * */

/**
 * Wait for a specified interval before resolving.
 * @returns A promise that resolves after the interval.
 */
export function waitCheckStatus(): Promise<void> {
	//

	//
	// Return a promise that resolves after the interval

	return new Promise(resolve => setTimeout(resolve, PDF_STATUS_POLL_INTERVAL_MS));
}
