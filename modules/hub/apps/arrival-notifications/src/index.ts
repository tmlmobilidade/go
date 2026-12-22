/* * */

import { runOnInterval } from '@tmlmobilidade/go-utils-exec';
import { Logger, Timer } from '@tmlmobilidade/go-utils-telemetry';

import { sendArrivalNotifications } from './tasks/send-arrival-notifications.js';

/* * */

async function main() {
	//

	//
	// Initialize the logger and start timing this cycle

	Logger.init();

	const timer = new Timer();

	//
	// Match active subscriptions against the latest arrival predictions

	await sendArrivalNotifications();

	//
	// Log the total time taken for this cycle

	Logger.terminate(`Arrival notifications completed in ${timer.get()}`);

	//
}

/* * */

await runOnInterval(main, { intervalMs: 15_000 });
