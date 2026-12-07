/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type ExtractionTaskContext, type ExtractionTaskResult, type OperationPostersV1Extraction, OperationPostersV1ExtractionPropertiesSchema } from '@tmlmobilidade/go-types-extractions';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';

import { exportPostersFile } from './export-posters-file.js';

/* * */

export async function operationPostersV1Extraction(context: ExtractionTaskContext, extraction: OperationPostersV1Extraction): Promise<ExtractionTaskResult> {
	//

	//
	// Parse the extraction properties

	const properties = OperationPostersV1ExtractionPropertiesSchema.parse(extraction.properties);

	//
	// Find the selected plans and validate them

	const plans = await goDb.operation.plans.findMany({
		_id: { $in: properties.plan_ids },
		agency_id: { $in: properties.agency_ids },
	});

	if (!plans.length) throw new Error('No selected plans found for the selected agencies.');
	if (plans.length !== properties.plan_ids.length) throw new Error('Some selected plans were not found for the selected agencies.');

	//
	// Set the attachment name

	context.attachment_name = `posters-v1-${extraction._id}.zip`;

	//
	// Export the plans posters

	await exportPostersFile(context, plans, extraction._id, properties);

	Logger.success(`Exported ${plans.length} plans posters in extraction ${extraction._id}.`);
}
