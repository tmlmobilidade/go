/* * */

import { type SQLiteColumn, SQLiteDatabase } from '@tmlmobilidade/go-clients-sqlite';
import { type OperationalDateInt, OperationalDateIntSchema } from '@tmlmobilidade/go-types-shared';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { type GtfsSQLTables, type ImportGtfsConfig } from './types/index.js';

/**
 * Imports a GTFS ZIP using the bundled Go CLI and opens its SQLite table handles.
 * Relative source and output paths resolve against the caller's working directory.
 * The caller owns the resulting database and its cleanup. Import failures reject.
 * T describes the complete table bundle; it does not validate or convert row values.
 * Custom bundles must account for missing tables in the source archive.
 */
export async function importGtfsToDatabase<T extends GtfsSQLTables>(config: ImportGtfsConfig): Promise<T> {
	//

	//
	// Setup a new disposable temporary directory to hold the imported GTFS SQLite database.
	// This ensures that the database and any intermediate files are isolated and can be cleaned up reliably.

	const temporaryDirectory = fs.mkdtempDisposableSync(path.join(os.tmpdir(), 'import-gtfs-'));

	//
	// Perform the actual GTFS import

	try {
		//

		//
		// Setup the config object that will be passed to the Golang CLI,
		// including the path to the temporary SQLite database.

		const importConfig = {
			...config,
			sqlite_config: {
				instancePath: path.join(temporaryDirectory.path, 'gtfs.db'),
			},
		};

		//
		// Determine the path to the Golang CLI executable
		// and invoke it with the prepared configuration.

		const executablePath = fileURLToPath(new URL('./bin/import-gtfs', import.meta.url));

		const stdout = await importGtfs(executablePath, importConfig);

		const databasePath = stdout.toString('utf8').trim();

		//
		// For the given database path returned by the Golang CLI,
		// initialize a new SQLite database instance.

		const database = new SQLiteDatabase({ instancePath: databasePath });

		//
		// Setup a function that will dynamically read the actual headers of each table
		// rather than imposing a fixed GTFS schema.

		const registerTable = (tableName: string, indexColumns: string[] = []) => {
			const header = database.databaseInstance.prepare(`PRAGMA table_info("${tableName}")`).all() as { name: string }[];
			if (!header.length) throw new Error(`Table ${tableName} not found`);
			// Repeated trip/shape lookups must not scan the entire imported feed.
			if (indexColumns.length && indexColumns.every(name => header.some(column => column.name === name))) {
				database.databaseInstance.exec(`CREATE INDEX IF NOT EXISTS idx_${tableName}_${indexColumns.join('_')} ON ${tableName} (${indexColumns.join(', ')})`);
			}
			const columns: SQLiteColumn<any>[] = header.map(column => ({ name: column.name, type: 'TEXT' }));
			return database.registerTable<any>(tableName, { columns });
		};

		//
		// For the particular case of calendar and calendar_dates tables,
		// we need to aggregate the operational dates for each service_id.

		const calendarDates = new Map<string, OperationalDateInt[]>();

		const calendarDatesTable = registerTable('calendar_dates');

		if (calendarDatesTable) {
			const rows = calendarDatesTable.query<{ date: string, service_id: string }>(
				'SELECT DISTINCT service_id, date FROM calendar_dates WHERE exception_type = \'1\'',
			);
			for (const row of rows) {
				const dates = calendarDates.get(row.service_id) ?? [];
				dates.push(OperationalDateIntSchema.parse(row.date));
				calendarDates.set(row.service_id, dates);
			}
		}

		//
		// Setup a cleanup function that will remove the temporary directory
		// and clean up the database instance when called.

		const cleanup = () => {
			try {
				database.cleanup();
			} finally {
				temporaryDirectory.remove();
			}
		};

		//
		// Finally return the aggregated GTFS data along
		// with the database instance and cleanup function.

		return {
			_db: database,
			calendar_dates: Object.fromEntries(calendarDates),
			cleanup,
			routes: registerTable('routes'),
			shapes: registerTable('shapes', ['shape_id', 'shape_pt_sequence']),
			stop_times: registerTable('stop_times', ['trip_id', 'stop_sequence']),
			stops: registerTable('stops'),
			trips: registerTable('trips', ['shape_id', 'trip_id']),
		} as unknown as T;
	} catch (error) {
		temporaryDirectory.remove();
		throw error;
	}
}

/**
 * Collect stdout as data while forwarding telemetry from stderr as it arrives.
 */
async function importGtfs(executablePath: string, config: ImportGtfsConfig): Promise<Buffer> {
	return new Promise((resolve, reject) => {
		const child = spawn(executablePath, ['-config', JSON.stringify(config)], {
			stdio: ['ignore', 'pipe', 'pipe'],
		});
		const chunks: Buffer[] = [];
		let stderr = '';
		child.stdout.on('data', (chunk: Buffer) => chunks.push(chunk));
		child.stderr.setEncoding('utf8').on('data', (chunk: string) => {
			stderr += chunk;
			process.stderr.write(chunk);
		});
		child.on('error', reject);
		child.on('close', (code, signal) => {
			if (code !== 0) return reject(new Error(`GTFS import failed (${signal ?? code}): ${stderr.trim()}`));
			resolve(Buffer.concat(chunks));
		});
	});
}
