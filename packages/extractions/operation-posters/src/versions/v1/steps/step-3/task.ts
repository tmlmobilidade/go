/* * */

import { type ExtractionTaskContext, type OperationPostersV1Extraction } from '@tmlmobilidade/go-types-extractions';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';
import fs from 'fs';
import { pipeline } from 'stream/promises';

import { type OperationPostersV1Context } from '../context/type.js';
import { generateParametersJson } from './generate-parameters.js';
import { generatePDF } from './generate-pdf.js';
import { generateToken } from './generate-token.js';
import { getPDFStatus } from './get-pdf-status.js';

/**
 * This function retrieves the requested plans from database and storage
 * and imports them, and merges them into a single GTFS file.
 * @param context The extraction task context containing metadata and output path information.
 * @param extraction The operation posters extraction object containing the extraction ID and properties.
 */
export async function step3(extraction: OperationPostersV1Extraction, stepsContext: OperationPostersV1Context) {
	//

	//
	// Generate a new access token

	await generateToken();

	//
	// Prepare the parameters for this upload

	const parameters = generateParametersJson(extraction.properties.start_date);

	Logger.info({ message: `ZPHERES parameters.json: ${parameters}` });

	//
	// Submit the poster GTFS to ZPHERES

	Logger.info({ message: `Submitting poster GTFS for export ${stepsContext.step_1.output_zip_path} to ZPHERES.` });
	const pdfId = await generatePDF(stepsContext.step_1.output_zip_path, parameters);

	Logger.info({ message: `Created ZPHERES PDF job ${pdfId} for poster export ${exportId}.` });

	//
	// Wait for the PDF status

	let pdfStatus = await getPDFStatus(pdfId);

	while (pdfStatus.status !== 'done') {
		if (pdfStatus.status === 'error' || pdfStatus.status === 'failed') {
			throw new Error(`PDF job ${pdfId} failed: ${JSON.stringify(pdfStatus).slice(0, 4_000)}. Request ZIP: ${preservedRequestZipPath}`);
		}

		Logger.info({ message: `ZPHERES PDF job ${pdfId} is ${pdfStatus.status}.` });

		//
		// Wait for 15 seconds between runs

		await new Promise(resolve => setTimeout(resolve, 15_000));

		pdfStatus = await getPDFStatus(pdfId);
	}

	//
	// Return the download URL

	if (!pdfStatus.downloadLink) {
		throw new Error(`PDF job ${pdfId} completed without a download URL.`);
	}

	Logger.info({ message: `Poster export ${exportId} is ready for download from ZPHERES.` });

	//
	// Download the plan posters

	const response = await fetch(pdfStatus.downloadLink);

	if (!response.ok) throw new Error(`Poster ZIP download failed: HTTP ${response.status}.`);
	if (!response.body) throw new Error('Poster ZIP download returned no body.');

	//
	// Write the plan posters to the output file

	await pipeline(response.body, fs.createWriteStream(context.output_path));

	//
	// Request the Hitouch API and send the GTFS file.
	// Keep a loop to periodically check the status of the request and handle retries if necessary.

	//
	// Once complete, download the processed GTFS file from the Hitouch API and save it to storage

	//
}
