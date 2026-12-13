import { importGtfsToDatabase } from '@tmlmobilidade/go-utils-import-gtfs';
import { distance } from '@turf/distance';
import assert from 'node:assert/strict';
import { createWriteStream } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { test } from 'node:test';
import { ZipFile } from 'yazl';

import { calculateGtfsStatistics } from '../src/tasks/plans/calculate-plan-statistics/steps/calculate-gtfs-statistics.js';

test('uses each trip’s recorded distance when its shape geometry is missing', async () => {
	const directory = await mkdtemp(join(tmpdir(), 'plan-statistics-test-'));
	try {
		const archive = new ZipFile();
		const path = join(directory, 'gtfs.zip');
		const files = {
			calendar_dates: 'service_id,date,exception_type\nweekday,20240101,1\nweekday,20240102,1\nweekday,20240103,1\n',
			routes: 'route_id,route_short_name\nroute,1002\n',
			shapes: 'shape_id,shape_pt_lat,shape_pt_lon,shape_pt_sequence\nvalid,38,-9,1\nvalid,38.01,-9,2\n',
			stop_times: 'trip_id,stop_sequence,shape_dist_traveled\na,10,8\na,2,1.5\nb,2,0\nb,10,5\n',
			stops: 'stop_id\n1\n',
			trips: 'trip_id,service_id,shape_id\na,weekday,missing\nb,weekday,missing\nc,weekday,valid\n',
		};
		for (const [file, contents] of Object.entries(files)) {
			archive.addBuffer(Buffer.from(contents), `${file}.txt`);
		}
		archive.end();
		await pipeline(archive.outputStream, createWriteStream(path));

		const gtfs = await importGtfsToDatabase({ source: { path }, sqlite_config: { memory: true } });
		try {
			const geometryKm = distance([-9, 38], [-9, 38.01], { units: 'kilometers' });
			assert.deepEqual(calculateGtfsStatistics(gtfs, 20240101, 20240102), {
				line_count: 1,
				trip_count: 3,
				vkm_count: (6.5 + 5 + geometryKm) * 2,
			});

			gtfs._db.databaseInstance.prepare('UPDATE stop_times SET shape_dist_traveled = ? WHERE trip_id = ? AND stop_sequence = ?').run('', 'a', '10');
			assert.throws(() => calculateGtfsStatistics(gtfs, 20240101, 20240102), /Cannot calculate VKMs: insufficient geometry for shape "missing" of trip "a"/);
		} finally {
			gtfs._db.databaseInstance.close();
		}
	} finally {
		await rm(directory, { force: true, recursive: true });
	}
});
