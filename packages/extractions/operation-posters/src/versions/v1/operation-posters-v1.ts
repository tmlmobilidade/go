/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type ExtractionTaskContext, type ExtractionTaskResult, type OperationPostersV1Extraction, OperationPostersV1ExtractionPropertiesSchema } from '@tmlmobilidade/go-types-extractions';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';
import fs from 'node:fs';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';

import { generatePlanDownload } from './generate-plan-download.js';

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

	if (!plans.length) {
		throw new Error('No selected plans found for the selected agencies.');
	}

	//
	// Set the attachment name

	context.attachment_name = `posters-v1-${extraction._id}.zip`;

	//
	// Export the plans posters

	const downloadUrl = await generatePlanDownload(plans, extraction._id, {
		canvas_profile: properties.canvas_profile ?? 'auto',
		content: properties.content,
		filter_mode: properties.filter_mode,
		line_ids: properties.line_ids ?? [],
		start_date: properties.start_date,
		stop_ids: properties.stop_ids ?? [],
	});

	//
	// Download the plan posters

	const outputFilePath = path.join(context.output_path, `posters-${extraction._id}.zip`);

	const response = await fetch(downloadUrl);

	if (!response.ok) throw new Error(`Poster ZIP download failed: HTTP ${response.status}.`);
	if (!response.body) throw new Error('Poster ZIP download returned no body.');

	//
	// Write the plan posters to the output file

	await pipeline(response.body, fs.createWriteStream(outputFilePath));

	//
	// Return the output file path as part of the extraction result

	Logger.success(`Exported ${plans.length} plans posters in extraction ${extraction._id}.`);
}
