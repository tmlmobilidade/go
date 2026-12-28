/* * */

import { type HubV1GtfsAgency, type HubV1GtfsCalendarDates, type HubV1GtfsFeedInfo, type HubV1GtfsPlans, type HubV1GtfsRoutes, type HubV1GtfsShapes, type HubV1GtfsStops, type HubV1GtfsStopTimes, type HubV1GtfsTrips } from '@tmlmobilidade/go-types-hub';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { BatchWriter } from '@tmlmobilidade/go-utils-exec';
import { stringify as csvStringify } from 'csv-stringify/sync';
import fs from 'node:fs';

/* * */

export interface OperationPostersV1Step1Context {
	run_id: string
	workdir: {
		path: string
		remove: () => void
	}
	writers: {
		agency: BatchWriter<HubV1GtfsAgency>
		calendar_dates: BatchWriter<HubV1GtfsCalendarDates>
		feed_info: BatchWriter<HubV1GtfsFeedInfo>
		plans: BatchWriter<HubV1GtfsPlans>
		routes: BatchWriter<HubV1GtfsRoutes>
		shapes: BatchWriter<HubV1GtfsShapes>
		stop_times: BatchWriter<HubV1GtfsStopTimes>
		stops: BatchWriter<HubV1GtfsStops>
		trips: BatchWriter<HubV1GtfsTrips>
	}
}

/**
 * Initializes the context for the GTFS export process.
 * @returns The initialized context for the GTFS export process.
 */
export function initOperationPostersV1Step1Context(): OperationPostersV1Step1Context {
	//

	//
	// Generate a timestamp string to be used as the
	// identifier for this export run.

	const runId = Dates.now('Europe/Lisbon').toFormat('yyyyLLdd-HHmm-ss');

	//
	// Use the run ID to prepare the working directory.

	const temporaryPath = fs.mkdtempDisposableSync(`operation-posters-step-1-${runId}`);

	const workdirContext: OperationPostersV1Step1Context['workdir'] = {
		path: temporaryPath.path,
		remove: temporaryPath.remove,
	};

	//
	// Setup the writers for each GTFS file.

	const writersContext: OperationPostersV1Step1Context['writers'] = {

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

		feed_info: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/feed_info.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'feed_info',
		}),

		plans: new BatchWriter({
			batch_size: 100_000,
			insertFn: async (data) => {
				const dirPath = `${workdirContext.path}/plans.txt`;
				const fileAlreadyExists = fs.existsSync(dirPath);
				const csvData = csvStringify(data, { header: !fileAlreadyExists });
				fs.appendFileSync(dirPath, csvData, { encoding: 'utf-8', flush: true });
			},
			title: 'plans',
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
		run_id: runId,
		workdir: workdirContext,
		writers: writersContext,
	};
}
