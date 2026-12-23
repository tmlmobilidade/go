/* * */

import { setRidesAsWaiting } from '@tmlmobilidade/go-apex-pckg-callback';
import { parseRawApexTransactionSaleV30IntoSimplifiedApexOnBoardSale } from '@tmlmobilidade/go-apex-pckg-parsers';
import { labDb } from '@tmlmobilidade/go-interfaces-labdb';
import { type SimplifiedApexOnBoardSale } from '@tmlmobilidade/go-types-apex';
import { BatchWriter } from '@tmlmobilidade/go-utils-exec';
import { Logger, UptimeMonitor } from '@tmlmobilidade/go-utils-telemetry';
import { ZodError } from 'zod';

/* * */

const writer = new BatchWriter<SimplifiedApexOnBoardSale>({
	batch_size: 10_000,
	batch_timeout: 30_000,
	insertFn: async (data) => {
		await labDb.simplifiedApex.sales.insert('JSONEachRow', data);
	},
	title: await labDb.simplifiedApex.sales.getTableName(),
});

/**
 * Process the APEX Sale database operation by validating the operation type,
 * transforming the document, and writing it to the SimplifiedApexSales collection.
 * Additionally, publish heartbeats for each agency after processing the document.
 * @param databaseOperation The database operation containing the APEX Sale document to be processed.
 * @returns A promise that resolves when the APEX Sale document has been processed.
 */
export async function processRawApexTransactionSale(databaseOperation) {
	//

	//
	// Transform the APEX Sale document into a SimplifiedApexOnBoardSale
	// and write it to the database, using a batch writer.

	try {
		let parseResult: null | SimplifiedApexOnBoardSale = null;
		if (databaseOperation.fullDocument.version === 'sale-3.0') parseResult = parseRawApexTransactionSaleV30IntoSimplifiedApexOnBoardSale(databaseOperation.fullDocument);
		if (!parseResult) return;
		await writer.write(parseResult, {
			flushCallback: setRidesAsWaiting,
			writeCallback: () => UptimeMonitor.push('apex', 'raw-stream-sales'),
		});
	} catch (error) {
		const errorMessage = error instanceof ZodError
			? error.issues.map(issue => `${issue.path.join('.')} ${issue.message}`).join('; ')
			: error instanceof Error ? error.message : String(error);
		Logger.error({ attributes: { document: databaseOperation.fullDocument }, error, message: `Error transforming APEX Sale: ${databaseOperation.fullDocument.transaction.transactionId}: Reason: ${errorMessage}` });
	}

	//
};
