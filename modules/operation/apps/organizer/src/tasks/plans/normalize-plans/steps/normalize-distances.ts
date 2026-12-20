/* * */

import {
	type GtfsStrictV30Shapes,
	type GtfsStrictV30Stops,
	type GtfsStrictV30StopTimes,
	type GtfsStrictV30Trips,
} from '@tmlmobilidade/go-types-gtfs-strict';
import { BatchWriter, streamCsvFile } from '@tmlmobilidade/go-utils-exec';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';
import { stringify as csvStringify } from 'csv-stringify/sync';
import fs from 'node:fs';
import path, { join } from 'node:path';

import { getShapeDistanceAtCoordinate, normalizeShapeDistances } from './distances.js';

/* * */

interface NormalizeGtfsDistancesContext {
	paths: {
		base_dir_path: string
		extracted_dir_path: string
	}
}

export async function normalizeGtfsDistances(context: NormalizeGtfsDistancesContext): Promise<void> {
	const extractedDirPath = context.paths.extracted_dir_path;
	const outputDirPath = join(context.paths.base_dir_path, 'normalized-distances');

	fs.rmSync(outputDirPath, { force: true, recursive: true });
	fs.mkdirSync(outputDirPath, { recursive: true });

	const stopsById = new Map<string, [number, number]>();
	await streamCsvFile<GtfsStrictV30Stops>(path.join(extractedDirPath, 'stops.txt'), async (data) => {
		stopsById.set(data.stop_id, [Number(data.stop_lon), Number(data.stop_lat)]);
	});

	const shapeIdByTripId = new Map<string, string>();
	await streamCsvFile<GtfsStrictV30Trips>(path.join(extractedDirPath, 'trips.txt'), async (data) => {
		shapeIdByTripId.set(data.trip_id, data.shape_id);
	});

	const shapePointsById = new Map<string, GtfsStrictV30Shapes[]>();
	await streamCsvFile<GtfsStrictV30Shapes>(path.join(extractedDirPath, 'shapes.txt'), async (data) => {
		const shapePoints = shapePointsById.get(data.shape_id) ?? [];
		shapePoints.push(data);
		shapePointsById.set(data.shape_id, shapePoints);
	});

	const shapeLinesById = new Map<string, ReturnType<typeof normalizeShapeDistances>['line']>();
	const shapesWriter = createCsvWriter<GtfsStrictV30Shapes>(join(outputDirPath, 'shapes.txt'), 'shapes');

	for (const [shapeId, shapePoints] of shapePointsById) {
		const normalizedShape = normalizeShapeDistances(shapePoints);
		shapeLinesById.set(shapeId, normalizedShape.line);

		for (const shapePoint of normalizedShape.points) {
			await shapesWriter.write(shapePoint);
		}
	}

	await shapesWriter.flush();

	const lastDistanceByTripId = new Map<string, number>();
	const tripsWithoutShapes = new Set<string>();
	const stopTimesWriter = createCsvWriter<GtfsStrictV30StopTimes>(join(outputDirPath, 'stop_times.txt'), 'stop_times');

	await streamCsvFile<GtfsStrictV30StopTimes>(path.join(extractedDirPath, 'stop_times.txt'), async (data) => {
		const shapeId = shapeIdByTripId.get(data.trip_id);
		const shapeLine = shapeId ? shapeLinesById.get(shapeId) : undefined;
		const stopCoordinates = stopsById.get(data.stop_id);

		if (!shapeId) {
			tripsWithoutShapes.add(data.trip_id);
			await stopTimesWriter.write(data);
			return;
		}

		if (!shapeLine) {
			throw new Error(`No shape found for trip "${data.trip_id}" in stop_times.txt.`);
		}

		if (!stopCoordinates) {
			throw new Error(`No stop "${data.stop_id}" found for trip "${data.trip_id}" in stops.txt.`);
		}

		const distance = getShapeDistanceAtCoordinate(shapeLine, stopCoordinates, data.stop_id);
		const previousDistance = lastDistanceByTripId.get(data.trip_id) ?? 0;
		const normalizedDistance = Math.max(previousDistance, distance);
		lastDistanceByTripId.set(data.trip_id, normalizedDistance);

		await stopTimesWriter.write({ ...data, shape_dist_traveled: normalizedDistance });
	});

	await stopTimesWriter.flush();

	if (tripsWithoutShapes.size > 0) {
		Logger.warning({ message: `Could not recalculate stop_times distances for ${tripsWithoutShapes.size} trips without a shape_id.` });
	}

	fs.rmSync(path.join(extractedDirPath, 'shapes.txt'), { force: true });
	fs.rmSync(path.join(extractedDirPath, 'stop_times.txt'), { force: true });

	fs.renameSync(join(outputDirPath, 'shapes.txt'), path.join(extractedDirPath, 'shapes.txt'));
	fs.renameSync(join(outputDirPath, 'stop_times.txt'), path.join(extractedDirPath, 'stop_times.txt'));

	Logger.success({ message: 'Recalculated shape and stop_times distances from GTFS coordinates.', spacesAfter: 1 });
}

function createCsvWriter<T>(filePath: string, title: string) {
	return new BatchWriter<T>({
		batch_size: 100_000,
		insertFn: async (data) => {
			const fileAlreadyExists = fs.existsSync(filePath);
			let csvData = csvStringify(data, { header: !fileAlreadyExists });
			if (fileAlreadyExists) csvData = '\n' + csvData;
			fs.appendFileSync(filePath, csvData, { encoding: 'utf-8', flush: true });
		},
		title,
	});
}
