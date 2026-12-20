/* eslint @typescript-eslint/prefer-optional-chain: off */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, test } from 'node:test';

import { getShapeDistanceAtCoordinate, normalizeShapeDistances } from '../src/tasks/plans/normalize-plans/steps/distances.js';
import { normalizeGtfsDistances } from '../src/tasks/plans/normalize-plans/steps/normalize-distances.js';

/* * */

function parseCsv(filePath) {
	const [headerLine, ...rows] = fs.readFileSync(filePath, 'utf-8').trim().split('\n');
	const headers = headerLine.split(',');

	return rows.map((row) => {
		return Object.fromEntries(row.split(',').map((value, index) => [headers[index], value]));
	});
}

describe('GTFS shape distance normalization', () => {
	test('recalculates cumulative distances in shape sequence order', () => {
		const normalized = normalizeShapeDistances([
			{ shape_dist_traveled: 999, shape_id: 'shape-1', shape_pt_lat: 0, shape_pt_lon: 0.001, shape_pt_sequence: 2 },
			{ shape_dist_traveled: 999, shape_id: 'shape-1', shape_pt_lat: 0, shape_pt_lon: 0, shape_pt_sequence: 1 },
		]);

		assert.equal(normalized.points[0].shape_dist_traveled, 0);
		assert.ok(Math.abs(normalized.points[1].shape_dist_traveled - 111.195) < 1);
	});

	test('calculates a stop distance as its nearest point along the shape', () => {
		const normalized = normalizeShapeDistances([
			{ shape_dist_traveled: 0, shape_id: 'shape-1', shape_pt_lat: 0, shape_pt_lon: 0, shape_pt_sequence: 1 },
			{ shape_dist_traveled: 0, shape_id: 'shape-1', shape_pt_lat: 0, shape_pt_lon: 0.001, shape_pt_sequence: 2 },
			{ shape_dist_traveled: 0, shape_id: 'shape-1', shape_pt_lat: 0, shape_pt_lon: 0.002, shape_pt_sequence: 3 },
		]);

		const distance = getShapeDistanceAtCoordinate(normalized.line, [0.0015, 0.001]);

		assert.ok(Math.abs(distance - 166.792) < 1);
	});

	test('rejects shapes with fewer than two points', () => {
		assert.throws(
			() => normalizeShapeDistances([
				{ shape_dist_traveled: 0, shape_id: 'shape-1', shape_pt_lat: 0, shape_pt_lon: 0, shape_pt_sequence: 1 },
			]),
			/at least two points/,
		);
	});

	test('rewrites shape and stop_times distances in the extracted GTFS', async () => {
		const baseDirPath = fs.mkdtempSync(path.join(os.tmpdir(), 'normalize-distances-'));
		const extractedDirPath = path.join(baseDirPath, 'extracted');
		fs.mkdirSync(extractedDirPath);

		try {
			fs.writeFileSync(path.join(extractedDirPath, 'stops.txt'), [
				'stop_id,stop_lat,stop_lon',
				'stop-1,0,0.0005',
				'stop-2,0,0.0015',
			].join('\n'));
			fs.writeFileSync(path.join(extractedDirPath, 'trips.txt'), [
				'trip_id,shape_id',
				'trip-1,shape-1',
			].join('\n'));
			fs.writeFileSync(path.join(extractedDirPath, 'shapes.txt'), [
				'shape_id,shape_pt_lat,shape_pt_lon,shape_pt_sequence,shape_dist_traveled',
				'shape-1,0,0,1,999',
				'shape-1,0,0.001,2,999',
				'shape-1,0,0.002,3,999',
			].join('\n'));
			fs.writeFileSync(path.join(extractedDirPath, 'stop_times.txt'), [
				'trip_id,stop_id,stop_sequence,shape_dist_traveled',
				'trip-1,stop-1,1,999',
				'trip-1,stop-2,2,999',
			].join('\n'));

			await normalizeGtfsDistances({
				paths: {
					base_dir_path: baseDirPath,
					extracted_dir_path: extractedDirPath,
				},
			});

			const normalizedShapes = parseCsv(path.join(extractedDirPath, 'shapes.txt'));
			const normalizedStopTimes = parseCsv(path.join(extractedDirPath, 'stop_times.txt'));

			assert.ok(Math.abs(Number(normalizedShapes[2].shape_dist_traveled) - 222.39) < 1);
			assert.ok(Math.abs(Number(normalizedStopTimes[0].shape_dist_traveled) - 55.598) < 1);
			assert.ok(Math.abs(Number(normalizedStopTimes[1].shape_dist_traveled) - 166.792) < 1);
		} finally {
			fs.rmSync(baseDirPath, { force: true, recursive: true });
		}
	});
});
