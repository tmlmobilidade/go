/* * */

import { Dates } from '@tmlmobilidade/go-utils-dates';
import fs from 'node:fs';

import { type OperationPostersV1Context } from './type.js';

/**
 * Initializes the context for the GTFS export process.
 * @returns The initialized context for the GTFS export process.
 */
export function initOperationPostersV1Step3Context(): OperationPostersV1Context['step_3'] {
	//

	//
	// Generate a timestamp string to be used as the
	// identifier for this extraction run.

	const runId = Dates.now('Europe/Lisbon').toFormat('yyyyLLdd-HHmm-ss');

	//
	// Use the run ID to prepare the working directory.

	const temporaryPath = fs.mkdtempDisposableSync(`operation-posters-step-3-${runId}`);

	const workdirContext: OperationPostersV1Context['step_3']['workdir'] = {
		path: temporaryPath.path,
		remove: temporaryPath.remove,
	};

	//
	// Return the initialized context.

	return {
		workdir: workdirContext,
	};
}
