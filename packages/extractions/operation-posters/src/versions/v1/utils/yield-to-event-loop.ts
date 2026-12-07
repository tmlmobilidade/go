/* * */

import { ROWS_PER_EVENT_LOOP_YIELD } from '../types/consts.js';

/**
 * Allow database and SSH keepalive timers to run during large synchronous exports.
 * @param rowCount - The number of rows to yield for.
 * @returns A promise that resolves when the yield is complete.
 */
export async function yieldToEventLoop(rowCount?: number): Promise<void> {
	//

	//
	// Skip intermediate rows when a batch counter is provided

	if (rowCount !== undefined && rowCount % ROWS_PER_EVENT_LOOP_YIELD !== 0) return;

	//
	// Yield so pending timers and I/O callbacks can run

	await new Promise<void>(resolve => setImmediate(resolve));
}
