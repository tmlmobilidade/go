/* * */

import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { type ExtractionTaskContext, type ExtractionTaskResult, type OfferZonesV1Extraction } from '@tmlmobilidade/go-types-extractions';
import { BatchWriter } from '@tmlmobilidade/go-utils-exec';
import { stringify as csvStringify } from 'csv-stringify/sync';
import fs from 'node:fs';
import path from 'node:path';

import { buildZonesExtractionQuery } from './apply-query.js';
import { parseZonesExtraction } from './transform.js';
import { type OfferZonesV1OutputRow, OfferZonesV1OutputRowSchema } from './types.js';

/**
 * Exports the permitted zones matching the list filters to a CSV file.
 * @param context The extraction task context.
 * @param extraction The extraction to run.
 */
export async function extractOfferZonesV1(context: ExtractionTaskContext, extraction: OfferZonesV1Extraction): Promise<ExtractionTaskResult> {
	//

	//
	// Prepare filters and permissions

	const pipeline = await buildZonesExtractionQuery(extraction);

	//
	// Fetch zones matching the filters and permissions

	const foundZones = await goDb.offer.zones.aggregate(pipeline);

	//
	// Prepare the CSV file and batch writer
	//
	// The geometry is left out: GeoJSON polygons do not fit in a CSV cell.

	const csvColumns = ['_id', 'code', 'name', 'agency_ids'] satisfies (keyof OfferZonesV1OutputRow)[];
	const fileName = `offer-zones-v1-${extraction._id}.csv`;
	const outputFilePath = path.join(context.output_path, fileName);
	const csvHeader = csvStringify([], { columns: csvColumns, header: true });

	// Write the header before processing zones so empty results still produce a valid CSV.
	fs.writeFileSync(outputFilePath, csvHeader, { encoding: 'utf-8', flush: true });

	const csvWriter = new BatchWriter<OfferZonesV1OutputRow>({
		batch_size: 100_000,
		insertFn: async (outputRows) => {
			const csvData = csvStringify(outputRows, {
				cast: {
					// Replace line breaks inside cells so each zone occupies a single CSV line.
					string: cellValue => cellValue.replaceAll(/[\r\n\u2028\u2029]+/g, ' '),
				},
				columns: csvColumns,
				header: false,
			});
			fs.appendFileSync(outputFilePath, csvData, { encoding: 'utf-8', flush: true });
		},
		// Do not retry appends: a partially written batch could be duplicated.
		max_retries: 0,
		title: 'offer_zones_v1',
	});

	//
	// Parse the aggregation result into CSV

	for (const foundZone of foundZones) {
		//

		//
		// Format the output row

		const outputRow = parseZonesExtraction(foundZone);

		const validatedOutputRow = OfferZonesV1OutputRowSchema.parse(outputRow);

		await csvWriter.write(validatedOutputRow);
	}

	await csvWriter.flush();
}
