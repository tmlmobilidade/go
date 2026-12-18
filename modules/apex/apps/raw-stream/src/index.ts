/* * */

import { processRawApexTransactionBankingTap } from '@/tasks/banking-taps.js';
import { processRawApexTransactionInspectionDecision } from '@/tasks/inspection-decisions.js';
import { processRawApexTransactionInspection } from '@/tasks/inspections.js';
import { processRawApexTransactionLocation } from '@/tasks/locations.js';
import { processRawApexTransactionRefund } from '@/tasks/refunds.js';
import { processRawApexTransactionSale } from '@/tasks/sales.js';
import { processRawApexTransactionValidation } from '@/tasks/validations.js';
import { rawDb } from '@tmlmobilidade/go-interfaces-rawdb';
import { Logger, pushUptime } from '@tmlmobilidade/go-utils-telemetry';

/* * */

function withUptime(handler: (change: unknown) => unknown | Promise<unknown>) {
	return async (change: unknown) => {
		try {
			await handler(change);
			void pushUptime('apex', 'raw-stream', { status: 'up' });
		}
		catch (err) {
			void pushUptime('apex', 'raw-stream', { msg: 'stream failed', status: 'down' });
			throw err;
		}
	};
}

/* * */

(async function init() {
	//

	//

	Logger.init();

	void pushUptime('apex', 'raw-stream', { status: 'up' });

	//
	// Watch for changes to the RawApexTransactions collection
	// and process the documents immediately.

	const rawApexTransactionsCollection = await rawDb.apex.transactions.getCollection();

	rawApexTransactionsCollection
		.watch([{ $match: { 'fullDocument.version': { $in: ['banking-tap-4.0'] } } }])
		.on('change', withUptime(processRawApexTransactionBankingTap));

	rawApexTransactionsCollection
		.watch([{ $match: { 'fullDocument.version': { $in: ['inspection-decision-2.0'] } } }])
		.on('change', withUptime(processRawApexTransactionInspectionDecision));

	rawApexTransactionsCollection
		.watch([{ $match: { 'fullDocument.version': { $in: ['inspection-2.0'] } } }])
		.on('change', withUptime(processRawApexTransactionInspection));

	rawApexTransactionsCollection
		.watch([{ $match: { 'fullDocument.version': { $in: ['location-3.0'] } } }])
		.on('change', withUptime(processRawApexTransactionLocation));

	rawApexTransactionsCollection
		.watch([{ $match: { 'fullDocument.version': { $in: ['refund-3.0'] } } }])
		.on('change', withUptime(processRawApexTransactionRefund));

	rawApexTransactionsCollection
		.watch([{ $match: { 'fullDocument.version': { $in: ['sale-3.0'] } } }])
		.on('change', withUptime(processRawApexTransactionSale));

	rawApexTransactionsCollection
		.watch([{ $match: { 'fullDocument.version': { $in: ['validation-2.0', 'validation-3.0', 'validation-4.0', 'validation-5.0'] } } }])
		.on('change', withUptime(processRawApexTransactionValidation));

	//
})();
