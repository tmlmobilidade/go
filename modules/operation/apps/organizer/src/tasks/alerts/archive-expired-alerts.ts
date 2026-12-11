/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { buildExpiredAlertsFilter } from '@tmlmobilidade/go-types-operation';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { Logger, Timer } from '@tmlmobilidade/go-utils-telemetry';

/**
 * Transitions published alerts whose configured publish_end_date has elapsed to archived.
 * @param now Current timestamp in Unix milliseconds.
 * @returns The number of archived alert documents.
 */
export async function archiveExpiredAlertsTask(now = Dates.now('utc').unix_milliseconds): Promise<number> {
	//

	const timer = new Timer();

	Logger.info({ message: 'Archiving expired alerts...' });

	const alertsCollection = await goDb.operation.alerts.getCollection();

	const result = await alertsCollection.updateMany(
		buildExpiredAlertsFilter(now),
		{
			$set: {
				publish_status: 'archived',
				updated_at: now,
				updated_by: 'system',
			},
		},
	);

	Logger.success(`Archived ${result.modifiedCount} expired alerts (${timer.get()}).`);

	return result.modifiedCount;
}
