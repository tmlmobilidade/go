/* * */

import { type ExtractionTaskContext, type ExtractionTaskResult, type OperationPostersV1Extraction, OperationPostersV1ExtractionPropertiesSchema } from '@tmlmobilidade/go-types-extractions';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';
import fs from 'fs';

import { initOperationPostersV1StepsContext } from './steps/context/init-steps-context.js';
import { step1 } from './steps/step-1/task.js';
import { step2 } from './steps/step-2/task.js';
import { step3 } from './steps/step-3/task.js';

/* * */

export async function operationPostersV1Extraction(context: ExtractionTaskContext, extraction: OperationPostersV1Extraction): Promise<ExtractionTaskResult> {
	//

	//
	// Parse the extraction properties

	const properties = OperationPostersV1ExtractionPropertiesSchema.parse(extraction.properties);

	//
	// Initiate the extraction context for the operation posters V1 process

	const stepsContext = initOperationPostersV1StepsContext();

	//
	// Run each step in sequence

	await step1(extraction, stepsContext);

	await step2(extraction, stepsContext);

	await step3(extraction, stepsContext);

	//
	// Move the final output ZIP to the designated output path

	fs.renameSync(stepsContext.step_3.output_zip_path, context.output_path);

	//
	// Return the output file path as part of the extraction result

	Logger.success(`Exported ${properties.plan_ids.length} plans posters in extraction ${extraction._id}.`);
}
