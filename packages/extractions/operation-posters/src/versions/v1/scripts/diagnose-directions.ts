/* * */

import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import Papa from 'papaparse';

import { type DiagnosticTrip } from '../types/direction-diagnostics.js';
import { diagnoseDirections } from '../utils/diagnose-directions.js';

/* * */

const { values } = parseArgs({
	options: {
		example: { type: 'boolean' },
		input: { type: 'string' },
		output: { type: 'string' },
	},
});

if (Boolean(values.example) === Boolean(values.input)) {
	throw new Error('Use either --example or --input <GTFS directory>, optionally with --output <report.csv>.');
}

const input = fs.realpathSync(values.input || path.resolve(import.meta.dirname, '../../../../examples/branching'));
const output = path.resolve(values.output ?? 'direction-diagnostics.csv');
const directory = fs.realpathSync(path.dirname(output));
const relative = path.relative(input, directory);
if (path.extname(output) !== '.csv' || (relative !== '..' && !relative.startsWith(`..${path.sep}`))) {
	throw new Error('Choose a CSV output path outside the GTFS directory.');
}

//
// Read only the fields needed for comparison, preserving all identifiers as strings.

const trips = new Map<string, DiagnosticTrip>();
const circularRoutes: string[] = [];

if (fs.existsSync(path.join(input, 'routes.txt'))) {
	await readRows('routes.txt', (row) => {
		if (row.circular === '1') circularRoutes.push(row.route_id);
	});
}

await readRows('trips.txt', (row) => {
	if (!row.trip_id || !row.route_id || !row.shape_id) throw new Error('Expected trip_id, route_id and shape_id in trips.txt.');
	if (trips.has(row.trip_id)) throw new Error(`Duplicate trip_id in trips.txt: ${row.trip_id}`);
	trips.set(row.trip_id, { route_id: row.route_id, shape_id: row.shape_id, stop_times: [] });
});
if (!trips.size) throw new Error('No trips found in trips.txt.');

await readRows('stop_times.txt', (row) => {
	const trip = trips.get(row.trip_id);
	if (!trip) throw new Error(`Unknown trip_id in stop_times.txt: ${row.trip_id}`);
	trip.stop_times.push({ stop_id: row.stop_id, stop_sequence: row.stop_sequence?.trim() ? Number(row.stop_sequence) : NaN });
});

//
// Write a separate report. Exclusive creation also protects existing files and symlink targets.

const rows = diagnoseDirections(trips.values(), circularRoutes);
const csv = Papa.unparse(rows, {
	columns: ['route_id', 'variant_id', 'reference_variant_id', 'proposed_direction_id', 'decision', 'shared_stops', 'needs_review', 'review_reason'],
	newline: '\n',
});
fs.writeFileSync(output, `${csv}\n`, { flag: 'wx' });
console.log(`Wrote ${rows.length} variants (${rows.filter(row => row.needs_review).length} for review) to ${output}`);

/* * */

/**
 * Stream the input so large stop_times files do not need a second full copy in memory.
 */
function readRows(file: string, onRow: (row: Record<string, string>) => void): Promise<void> {
	return new Promise((resolve, reject) => {
		const stream = fs.createReadStream(path.join(input, file), 'utf8');
		Papa.parse<Record<string, string>>(stream, {
			complete: () => resolve(),
			delimiter: ',',
			error: reject,
			header: true,
			skipEmptyLines: 'greedy',
			step: ({ data, errors }, parser) => {
				try {
					if (errors.length) throw new Error(`${file}: ${errors[0].message}`);
					onRow(data);
				} catch (error) {
					reject(error);
					parser.abort();
					stream.destroy();
				}
			},
			transformHeader: header => header.trim(),
		});
	});
}
