import { runOnInterval } from '@tmlmobilidade/go-utils-exec';
import { Logger, Timer } from '@tmlmobilidade/go-utils-telemetry';

import { sendSampleNotifications } from './tasks/send-sample-notifications.js';

async function main() {
	Logger.init();
	const timer = new Timer();
	await sendSampleNotifications();
	Logger.terminate(`Sample arrival notifications completed in ${timer.get()}`);
}

await runOnInterval(main, { intervalMs: 10_000 });
