/* * */

import { type Plan } from '@tmlmobilidade/go-types-operation';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

import { getPDFStatus } from './controller/get-pdf-status.js';
import { importPlans } from './import-plans.js';
import { generateParametersJson } from './steps/step-3/generate-parameters.js';
import { generatePDF } from './steps/step-3/generate-pdf.js';
import { generateToken } from './steps/step-3/generate-token.js';
import { PDF_STATUS_POLL_INTERVAL_MS } from './types/consts.js';
import { type ExportHitouchConfig, type ExportHitouchOptions } from './types/export-hitouch-config.js';
import { type PDFStatus } from './types/interfaces.js';

/* * */

export async function generatePlanDownload(plans: Plan[], exportId: string, options?: ExportHitouchOptions): Promise<string> {
	//

	//
	// Setup export configuration and PDF status

	let exportConfig: ExportHitouchConfig | undefined;
	let pdfStatus: PDFStatus | undefined;

	//
	// Import plans to sqlite

	try {
		//

		//
		// Prepare the combined GTFS files

		Logger.info({ message: `Preparing combined GTFS files for poster export ${exportId} (${plans.length} plans).` });

		exportConfig = await importPlans(plans, { ...options, workdir: `/tmp/hitouch/export-${exportId}` });

		//
		// Preserve the HiTouch request ZIP file

		const requestZipPath = path.resolve(exportConfig.workdir, exportConfig.output);
		const preservedRequestZipPath = `/tmp/hitouch/export-${exportId}-request.zip`;

		fs.copyFileSync(requestZipPath, preservedRequestZipPath);
		Logger.info({ message: `Preserved HiTouch request ZIP at ${preservedRequestZipPath}.` });

		//
		// Generate a new access token

		await generateToken();

		//
		// Prepare the parameters for this upload

		const parameters = generateParametersJson(options?.start_date);

		Logger.info({ message: `ZPHERES parameters.json: ${parameters}` });

		//
		// Submit the poster GTFS to ZPHERES

		Logger.info({ message: `Submitting poster GTFS for export ${exportId} to ZPHERES.` });
		const pdfId = await generatePDF(exportConfig, parameters);

		Logger.info({ message: `Created ZPHERES PDF job ${pdfId} for poster export ${exportId}.` });

		//
		// Wait for the PDF status

		pdfStatus = await getPDFStatus(pdfId);

		while (pdfStatus.status !== 'done') {
			if (pdfStatus.status === 'error' || pdfStatus.status === 'failed') {
				throw new Error(`PDF job ${pdfId} failed: ${JSON.stringify(pdfStatus).slice(0, 4_000)}. Request ZIP: ${preservedRequestZipPath}`);
			}

			Logger.info({ message: `ZPHERES PDF job ${pdfId} is ${pdfStatus.status}.` });

			await delay(PDF_STATUS_POLL_INTERVAL_MS);
			pdfStatus = await getPDFStatus(pdfId);
		}

		//
		// Return the download URL

		if (!pdfStatus.downloadLink) {
			throw new Error(`PDF job ${pdfId} completed without a download URL.`);
		}

		const downloadUrl = pdfStatus.downloadLink;
		Logger.info({ message: `Poster export ${exportId} is ready for download from ZPHERES.` });

		return downloadUrl;
	} finally {
		if (exportConfig) {
			fs.rmSync(exportConfig.workdir, { force: true, recursive: true });
			Logger.info({ message: `Cleaned temporary files for poster export ${exportId}.` });
		}
	}
}
