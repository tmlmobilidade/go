/* * */

import { getEarliestDate } from '@tmlmobilidade/go-consts-configs';
import { getNormalizedEnvironment } from '@tmlmobilidade/go-consts-environment';
import { rawDb } from '@tmlmobilidade/go-interfaces-rawdb';
import { transformPcgiVehicleEventCore } from '@tmlmobilidade/go-tracker-pckg-shared';
import { runOnInterval } from '@tmlmobilidade/go-utils-exec';
import { Logger, Timer } from '@tmlmobilidade/go-utils-telemetry';
import { ObjectId } from 'mongodb';

/* * */

const PROCESS_ID = `${process.pid}-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;

/* * */

async function main() {
	//

	Logger.info({ message: `[${PROCESS_ID}] Starting...` });

	//

	const globalTimer = new Timer();

	//
	// Ask the coordinator for a batch of Core Vehicle Events to process

	const fetchCoordinatorTimer = new Timer();

	const currentEnvironment = getNormalizedEnvironment();
	let coordinatorUrl: string;
	if (currentEnvironment === 'dev') coordinatorUrl = `http://localhost:5050/core-vehicle-events`;
	else coordinatorUrl = `http://${currentEnvironment}-tracker-pt-tml-cm-core-migrate-coordinator.${currentEnvironment}-tracker.svc.cluster.local/core-vehicle-events`;

	Logger.info({ message: `[${PROCESS_ID}] Fetching core vehicle events session ID from coordinator: ${coordinatorUrl}/${PROCESS_ID}` });
	const coreVehicleEventsSessionId = await fetch(`${coordinatorUrl}/${PROCESS_ID}`)
		.then(response => response.text())
		.catch((error) => {
			Logger.error({ attributes: { error }, message: `[${PROCESS_ID}] Failed to fetch core vehicle events session ID from coordinator` });
			return null;
		});

	if (!coreVehicleEventsSessionId) {
		Logger.error({ message: `[${PROCESS_ID}] No core vehicle events session ID received.` });
		return;
	}

	Logger.info({ message: `[${PROCESS_ID}] Fetched core vehicle events session ID from coordinator: ${coreVehicleEventsSessionId} (fetch: ${fetchCoordinatorTimer.get()})` });

	//
	// Get the earliest date from which we have data to sync,
	// and perform the sync in time chunks until we reach the current date.

	const earliestDate = getEarliestDate();

	//
	// Sync all documents in the current timestamp chunk. We query the Source database for all documents
	// in the current timestamp chunk, parse them and write them to the Destination database.
	// This is done in batches, so that we don't overload the memory. The IDs are not checked on purpose
	// because they are impossible to calculate without fetching and parsing all documents,
	// so we just upsert them in the Destination database and the DB takes care of deduplication.

	const vehicleEventsCollection = await rawDb.coreManagementCopy.vehicleEvents.getCollection();

	const vehicleEventsCursor = vehicleEventsCollection
		.find({ status: coreVehicleEventsSessionId }, { sort: { millis: -1 } })
		.stream();

	let insertedCount = 0;

	for await (const document of vehicleEventsCursor) {
		const currentInsertedDocumentIds: string[] = [];
		try {
			// Logger.progress({ message: `Migrating "${document._id}"...` });
			// Transform the document
			const parsedDocuments = transformPcgiVehicleEventCore(document);
			// Write the documents to the destination databases
			for (const parsedDocument of parsedDocuments) {
				// Skip if document has no trip_id
				if (!parsedDocument.payload.vehicle?.trip?.tripId) continue;
				// If the document created_at is before the earliest date, skip it
				if (parsedDocument.created_at < earliestDate.unix_milliseconds) continue;
				// Write the document to the correct collection
				if (parsedDocument.agency_id === 'LA77N') {
					await rawDb.vehicleEvents.ptTmlCmVa.insertOne(parsedDocument);
					currentInsertedDocumentIds.push(parsedDocument._id);
					insertedCount++;
				}
				if (parsedDocument.agency_id === 'BNA17') {
					await rawDb.vehicleEvents.ptTmlCmRl.insertOne(parsedDocument);
					currentInsertedDocumentIds.push(parsedDocument._id);
					insertedCount++;
				}
				if (parsedDocument.agency_id === 'YA15B') {
					await rawDb.vehicleEvents.ptTmlCmTst.insertOne(parsedDocument);
					currentInsertedDocumentIds.push(parsedDocument._id);
					insertedCount++;
				}
				if (parsedDocument.agency_id === 'A2L1N') {
					await rawDb.vehicleEvents.ptTmlCmAlsa.insertOne(parsedDocument);
					currentInsertedDocumentIds.push(parsedDocument._id);
					insertedCount++;
				}
			}
			// Delete the document from the source database
			const deleteResult = await vehicleEventsCollection.deleteOne({ _id: new ObjectId(document._id) as unknown as string });
			// Logger.success({ message: `PCGI ID "${document._id}" -> [${parsedDocuments.map(doc => doc.agency_id).join('|')}] (x${currentInsertedDocumentIds.length}) [ ${currentInsertedDocumentIds.join(' | ')} ] (deleted: ${deleteResult.deletedCount})`, spacesAfter: 1 });
		} catch (error) {
			if (error.message.startsWith('E11000')) {
				// Logger.error({ message: `Duplicate document "${document._id}" found in source database. Deleting it from source database.` });
				const deleteResult = await vehicleEventsCollection.deleteOne({ _id: new ObjectId(document._id) as unknown as string });
				Logger.error({ attributes: { deleted_count: deleteResult.deletedCount, document_id: document._id }, error, message: `[${PROCESS_ID}] Deleted duplicate document "${document._id}" from source database` });
			} else {
				Logger.error({ attributes: { document_id: document._id }, error, message: `[${PROCESS_ID}] Failed to migrate document "${document._id}"` });
			}
		}
	}

	Logger.info({ message: `[${PROCESS_ID}] => Run took ${globalTimer.get()}. Migrated ${insertedCount} documents.` });
}

/* * */

await runOnInterval(main, { intervalMs: '1s', throwOnError: true });
