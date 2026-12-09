/* * */

import { getNormalizedEnvironment } from '@tmlmobilidade/go-consts-environment';
import { type ExtractionsCoordinatorResponse } from '@tmlmobilidade/go-core-pckg-types';
import { getExtractionsCoordinatorUrl } from '@tmlmobilidade/go-core-pckg-utils';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type ExtractionTaskContext } from '@tmlmobilidade/go-types-extractions';
import { runOnInterval, startHeartbeat } from '@tmlmobilidade/go-utils-exec';
import { Logger, Timer } from '@tmlmobilidade/go-utils-telemetry';
import { zipDirectory } from '@tmlmobilidade/go-utils-zip';
import fs from 'node:fs';
import path from 'node:path';

import { sendEmailNotification } from './utils/send-email-notification.js';
import { uploadTaskResult } from './utils/upload-task-result.js';
import { VERSIONS_MAP } from './versions.js';

/* * */

async function main() {
	//

	Logger.init();

	Logger.info({ message: 'globalTimer ...' });

	const globalTimer = new Timer();

	//
	// Ask the coordinator for a new Extraction ID to process

	Logger.info({ message: 'fetchCoordinatorTimer ...' });

	const fetchCoordinatorTimer = new Timer();

	Logger.info({ message: 'extractionId ...' });

	const extractionId = await fetch(getExtractionsCoordinatorUrl('extractions'))
		.then(response => response.json())
		.then(data => data as ExtractionsCoordinatorResponse)
		.then(data => data.extraction_id);

	if (!extractionId) {
		Logger.warning({ message: `No extraction to process. Skipping run. (fetch: ${fetchCoordinatorTimer.get()})` });
		return;
	}

	Logger.info({ message: `Received extraction ID from coordinator: ${extractionId} (fetch: ${fetchCoordinatorTimer.get()})` });

	//
	// Retrieve the extraction from the database

	Logger.info({ message: 'currentExtraction ...' });

	const currentExtraction = await goDb.core.extractions.findById(extractionId);

	if (!currentExtraction) {
		Logger.error({ message: `Extraction not found: ${extractionId}` });
		return;
	}

	//
	// Only run extractions from this worker's environment, including local development.
	// Legacy extractions without a source environment belong to production.

	Logger.info({ message: 'currentEnvironment ...' });

	const currentEnvironment = getNormalizedEnvironment();

	Logger.info({ message: 'sourceEnvironment ...' });

	const sourceEnvironment = currentExtraction.source_environment === undefined ? 'prd' : currentExtraction.source_environment;

	Logger.info({ message: 'sourceEnvironment !== currentEnvironment ...' });

	if (sourceEnvironment !== currentEnvironment) {
		Logger.warning({ message: `Skipping extraction ${extractionId}: source environment "${sourceEnvironment}" does not match worker environment "${currentEnvironment}".` });
		return;
	}

	//
	// Run the extraction job.
	// Set a heartbeat to keep the job alive.

	Logger.info({ message: 'heartbeat ...' });

	const heartbeat = startHeartbeat({
		intervalMs: 30_000,
		runFn: async () => {
			await goDb.core.extractions.updateOne({ _id: extractionId }, { processing_status: 'processing' });
		},
	});

	//
	// Initialize the extraction context

	Logger.info({ message: 'temporaryDirectory ...' });

	const temporaryDirectory = fs.mkdtempDisposableSync(`extraction-${extractionId}-`);

	Logger.info({ message: 'context ...' });

	const context: ExtractionTaskContext = {
		attachment_name: `extraction-${extractionId}.zip`,
		output_path: temporaryDirectory.path,
	};

	try {
		//

		//
		// Based on the extraction version, run the appropriate task.

		const taskTimer = new Timer();

		const taskRunner = VERSIONS_MAP[currentExtraction.version];
		if (!taskRunner) throw new Error(`No task runner found for version: ${currentExtraction.version}`);

		await taskRunner(context, currentExtraction);

		Logger.success(`Ran extraction "${extractionId}" task in ${taskTimer.get()}.`);

		//
		// Zip the extracted directory with the extraction files

		const zipTimer = new Timer();

		const zipFilePath = path.join(temporaryDirectory.path, context.attachment_name);

		await zipDirectory(temporaryDirectory.path, zipFilePath);

		Logger.success(`Zipped new extraction "${extractionId}" output directory in ${zipTimer.get()}.`);

		//
		// Upload the new extraction zip file to the storage provider.

		const uploadResult = await uploadTaskResult({
			attachment_name: context.attachment_name,
			created_by: currentExtraction.created_by,
			extraction_id: extractionId,
			updated_by: currentExtraction.updated_by,
			zip_file_path: zipFilePath,
		});

		//
		// Send email notification, if enabled

		if (currentExtraction.send_email_notification) {
			await sendEmailNotification({
				extraction_id: extractionId,
				user_id: currentExtraction.created_by as string,
			});
		}

		//
		// Perform workspace cleanup by stopping the heartbeat
		// and deleting the temporary directory

		heartbeat.stop();
		temporaryDirectory.remove();

		//
		// Update the extraction in the database.

		const updateExtractionTimer = new Timer();

		await goDb.core.extractions.updateOne({ _id: extractionId }, {
			attachment_id: uploadResult._id,
			processing_status: 'complete',
			retries: currentExtraction.retries + 1,
		});

		Logger.success(`Updated extraction "${extractionId}" in the database and stopped heartbeat in ${updateExtractionTimer.get()}.`);

		//
	} catch (error) {
		heartbeat.stop();
		temporaryDirectory.remove();
		await goDb.core.extractions.updateOne({ _id: extractionId }, { processing_status: 'error' });
		Logger.error({ error, message: `Error processing extraction ${extractionId}` });
		Logger.divider();
	}

	Logger.terminate(`Run took ${globalTimer.get()}`);
};

/* * */

await runOnInterval(main, { intervalMs: '10s' });
