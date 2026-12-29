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
export function initOperationPostersV1Step2Context(): OperationPostersV1Context['step_2'] {
	//

	//
	// Generate a timestamp string to be used as the
	// identifier for this extraction run.

	const runId = Dates.now('Europe/Lisbon').toFormat('yyyyLLdd-HHmm-ss');

	//
	// Use the run ID to prepare the working directory.

	const temporaryPath = fs.mkdtempDisposableSync(`operation-posters-step-2-${runId}`);

	const workdirContext: OperationPostersV1Context['step_2']['workdir'] = {
		path: temporaryPath.path,
		remove: temporaryPath.remove,
	};

	//
	// Setup the Step 2 output ZIP path

	const outputZipPath = `${workdirContext.path}/gtfs-step-2.zip`;

	//
	// Setup the Step 1 writers

	const writers: OperationPostersV1Context['step_2']['writers'] = {

		agency: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/agency.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'agency',
		}),

		calendar_assignments_ext: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/calendar_assignments_ext.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'calendar_assignments_ext',
		}),

		calendar_dates: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/calendar_dates.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'calendar_dates',
		}),

		day_types_ext: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/day_types_ext.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'day_types_ext',
		}),

		routes: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/routes.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'routes',
		}),

		routes_to_canvas_ext: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/routes_to_canvas_ext.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'routes_to_canvas_ext',
		}),

		shapes: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/shapes.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'shapes',
		}),

		shapes_ext: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/shapes_ext.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'shapes_ext',
		}),

		stop_times: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/stop_times.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'stop_times',
		}),

		stops: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/stops.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'stops',
		}),

		stops_to_canvas_ext: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/stops_to_canvas_ext.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'stops_to_canvas_ext',
		}),

		trips: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/trips.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'trips',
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
