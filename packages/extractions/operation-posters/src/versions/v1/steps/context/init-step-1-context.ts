/* * */

import { Dates } from '@tmlmobilidade/go-utils-dates';
import { BatchWriter } from '@tmlmobilidade/go-utils-exec';
import { stringify as csvStringify } from 'csv-stringify/sync';
import fs from 'node:fs';

import { type OperationPostersV1Context } from './type.js';

/**
 * Initializes the context for the GTFS export process.
 * @returns The initialized context for the GTFS export process.
 */
export function initOperationPostersV1Step1Context(): OperationPostersV1Context['step_1'] {
	//

	//
	// Generate a timestamp string to be used as the
	// identifier for this extraction run.

	const runId = Dates.now('Europe/Lisbon').toFormat('yyyyLLdd-HHmm-ss');

	//
	// Use the run ID to prepare the working directory.

	const temporaryPath = fs.mkdtempDisposableSync(`operation-posters-step-1-${runId}`);

	const workdirContext: OperationPostersV1Context['step_1']['workdir'] = {
		path: temporaryPath.path,
		remove: temporaryPath.remove,
	};

	//
	// Setup the Step 1 output ZIP path

	const outputZipPath = `${workdirContext.path}/gtfs.zip`;

	//
	// Setup the Step 1 writers

	const writers: OperationPostersV1Context['step_1']['writers'] = {

		agency: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/agency.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'agency.txt',
		}),

		calendar_dates: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/calendar_dates.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'calendar_dates.txt',
		}),

		routes: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/routes.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'routes.txt',
		}),

		shapes: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/shapes.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'shapes.txt',
		}),

		stop_times: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/stop_times.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'stop_times.txt',
		}),

		stops: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/stops.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'stops.txt',
		}),

		trips: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/trips.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'trips.txt',
		}),

	};

	//
	// Return the initialized context.

	return {
		output_zip_path: outputZipPath,
		workdir: workdirContext,
		writers: writers,
	};
}
