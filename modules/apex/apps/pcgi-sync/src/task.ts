/* * */

import { parsePcgiTransactionEntityIntoRawApexTransaction } from '@tmlmobilidade/go-apex-pckg-parsers';
import { pcgiFileManager } from '@tmlmobilidade/go-interfaces-pcgi-file-manager';
import { rawDb } from '@tmlmobilidade/go-interfaces-rawdb';
import { type RawApexTransaction } from '@tmlmobilidade/go-types-apex';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { BatchWriter, type PerformInTimeChunksItem } from '@tmlmobilidade/go-utils-exec';
import { Logger, Timer, UptimeMonitor } from '@tmlmobilidade/go-utils-telemetry';

/* * */

const writer = new BatchWriter<RawApexTransaction>({
	batch_size: 10_000,
	insertFn: async (data) => {
		const writeOps = data.map(doc => ({
			updateOne: {
				filter: { _id: doc._id },
				update: { $set: doc },
				upsert: true,
			},
		}));
		await rawDb.apex.transactions.bulkWrite(writeOps);
	},
	title: 'rawdb|raw-apex-transactions',
});

/**
 * Syncs PCGI Transaction Entities from the PCGI database
 * to the MongoDB database for a given time chunk.
 * @param timeChunk The time chunk to sync the data for.
 */
export async function syncPcgiTransactionEntities(timeChunk: PerformInTimeChunksItem) {
	//

	const timeChunkTimer = new Timer();

	const chunkStartDate = Dates
		.fromUnixMilliseconds(timeChunk.start)
		.setZone('utc', 'offset_only');

	const chunkEndDate = Dates
		.fromUnixMilliseconds(timeChunk.end)
		.setZone('utc', 'offset_only');

	Logger.spacer(1);
	Logger.divider(`APEX Tx [${timeChunk.total - timeChunk.index}/${timeChunk.total}] - ${chunkEndDate.iso}[${chunkEndDate.unix_milliseconds}] › ${chunkStartDate.iso}[${chunkStartDate.unix_milliseconds}]`, 150);

	//
	// Setup the queries for both the source and destination databases,
	// to retrieve the distinct IDs for the current timestamp chunk.

	const sourceQuery = {
		createdAt: {
			$gte: chunkStartDate.js_date,
			$lt: chunkEndDate.js_date,
		},
	};

	//
	// Get the distinct document IDs from the source database
	// and check which ones are missing in the destination database,
	// accross the entire database, so that we can sync only the missing ones.
	// This is necessary because the source database has duplicates on different dates,
	// so we need to check the entire destination database to find the missing ones.

	const distinctIdsTimer = new Timer();

	const sourceDbDistinctIds = await pcgiFileManager.fileManagement.transactionEntity.distinct('transactionId', sourceQuery);

	const matchingDocumentIds = await rawDb.apex.transactions.findMany({ _id: { $in: sourceDbDistinctIds } }, { projection: { _id: 1 } });
	const matchingDocumentIdsUnique = new Set(matchingDocumentIds.map(doc => doc._id));

	const missingDocumentIds = sourceDbDistinctIds.filter(id => !matchingDocumentIdsUnique.has(id));

	if (missingDocumentIds.length === 0) {
		Logger.success(`[APEX Tx] MATCH: All ${sourceDbDistinctIds.length} distinct IDs from source database matched with destination database. (${distinctIdsTimer.get()})`);
		return;
	}

	Logger.info({ message: `[APEX Tx] MISMATCH: Found ${missingDocumentIds.length} missing documents from source on destination database. (${distinctIdsTimer.get()})` });

	//
	// Sync all documents in the current timestamp chunk. We query the Source database for all documents
	// in the current timestamp chunk, parse them and write them to the Destination database.
	// This is done in batches, so that we don't overload the memory. The IDs are not checked on purpose
	// because they are impossible to calculate without fetching and parsing all documents,
	// so we just upsert them in the Destination database and the DB takes care of deduplication.

	const pcgidbTransactionEntitiesCollection = await pcgiFileManager.fileManagement.transactionEntity.getCollection();

	const pcgidbTransactionEntitiesStream = pcgidbTransactionEntitiesCollection.find({ transactionId: { $in: missingDocumentIds } }).stream();

	for await (const document of pcgidbTransactionEntitiesStream) {
		try {
			// Transform the document into a RawApexTransaction
			const parsedDocument = parsePcgiTransactionEntityIntoRawApexTransaction(document);
			await writer.write(parsedDocument, {
				writeCallback: () => UptimeMonitor.push('apex', 'pcgi-sync'),
			});
		} catch (error) {
			Logger.error({ attributes: { document }, error, message: `Error transforming APEX Transaction: ${document.transactionId}: Reason: ${error.message}` });
		}
	}

	await writer.flush();

	Logger.success(`[APEX Tx] Chunk ${timeChunk.total - timeChunk.index} took ${timeChunkTimer.get()}`);
};
