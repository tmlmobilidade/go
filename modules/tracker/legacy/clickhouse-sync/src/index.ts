/* * */

// import { syncVehicleEvents } from '@/task.js';
import { getEarliestDate } from '@tmlmobilidade/go-consts-configs';
import { performInTimeChunks, runOnInterval } from '@tmlmobilidade/go-utils-exec';
import { Logger, Timer } from '@tmlmobilidade/go-utils-telemetry';

/* * */

async function main() {
	throw new Error('Not implemented');
	try {
		//

		//
		// Initialize the logger

		Logger.init();

		const globalTimer = new Timer();

		//
		// Get the earliest date from which we have data to sync,
		// and perform the sync in time chunks until we reach the current date.

		const earliestDate = getEarliestDate();

		//
		// Divide the time range into chunks
		// and sync each one sequentially.

		// await performInTimeChunks({
		// 	onChunk: syncVehicleEvents,
		// 	splitBy: { minutes: 5 },
		// 	startDate: earliestDate.unix_milliseconds,
		// });

		Logger.terminate(`Run took ${globalTimer.get()}.`);

		//
	} catch (err) {
		Logger.error({ message: 'An error occurred while syncing clickhouse data.' });
		throw err;
	}
}

/* * */

await runOnInterval(main, { intervalMs: '5m', throwOnError: true });
