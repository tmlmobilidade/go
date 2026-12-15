/* * */

import { syncApexInspectionDecisions } from '@/task.js';
import { getEarliestDate } from '@tmlmobilidade/go-consts-configs';
import { performInTimeChunks, runOnInterval } from '@tmlmobilidade/go-utils-exec';
import { Logger, Timer, pushUptime } from '@tmlmobilidade/go-utils-telemetry';

/* * */

async function main() {
	//
	try {
		//
		Logger.init();

		void pushUptime('apex', 'raw-sync-inspection-decisions', { status: 'up' });

		const globalTimer = new Timer();

		//
		// Get the earliest date from which we have data to sync,
		// and perform the sync in time chunks until we reach the current date.

		const earliestDate = getEarliestDate();

		//
		// Divide the time range into chunks
		// and sync each one sequentially.

		await performInTimeChunks({
			intervalHrs: 2,
			onChunk: async (chunk) => {
				try {
					await syncApexInspectionDecisions(chunk);
				} catch (error) {
					// Verify if the error is related to
					// the distinct query being too big
					const keywords = ['distinct', 'too', 'big'];
					if (!keywords.some(keyword => error.message?.toLowerCase().includes(keyword))) throw error;
					Logger.warning({ error, message: 'Distinct query too big — splitting chunk into smaller chunks...' });
					// If it is, we need to repeat the process by splitting
					// the current chunk into smaller chunks
					await performInTimeChunks({
						endDate: chunk.end,
						intervalHrs: 5 / 60, // 5 minutes
						onChunk: async chunk => await syncApexInspectionDecisions(chunk),
						order: 'desc',
						startDate: chunk.start,
					});
				}
			},
			order: 'desc',
			startDate: earliestDate.unix_milliseconds,
		});

		Logger.terminate(`Run took ${globalTimer.get()}.`);

		void pushUptime('apex', 'raw-sync-inspection-decisions', { status: 'up' });

		//
	} catch (err) {
		void pushUptime('apex', 'raw-sync-inspection-decisions', { msg: 'sync failed', status: 'down' });
		Logger.critical({ error: err, message: 'An error occurred. Halting execution.' });
	}
}

/* * */


await runOnInterval(main, { intervalMs: '30m' });
