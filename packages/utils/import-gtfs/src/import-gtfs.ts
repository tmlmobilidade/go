/* * */

import { spawn } from 'node:child_process';
import { rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { initGtfsSqlTables } from './tables.js';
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
	// Get the executable path to the bundled Golang CLI for importing GTFS archives,
	// and execute it with the provided configuration.

	const executablePath = fileURLToPath(new URL('./bin/import-gtfs', import.meta.url));

	const stdout = await importGtfs(executablePath, config);

	//
	// Initialize the SQL tables. The source path or in-memory buffer for the SQLite database
	// is determined based on the configuration. If a disk-based SQLite database is used,
	// the path is extracted from the import output and cleaned up if necessary.

	const databaseSource = config.sqlite_config?.memory ? stdout : stdout.toString('utf8').trim();

	try {
		return initGtfsSqlTables<T>(databaseSource);
	} catch (error) {
		// Go owns this temporary directory when no output path was requested.
		// Remove it if TypeScript cannot open or index the completed import.
		if (typeof databaseSource === 'string' && !config.sqlite_config?.instancePath) {
			const directory = path.dirname(databaseSource);
			const pathIsTemporary = path.basename(directory).startsWith('import-gtfs-');
			if (pathIsTemporary) rmSync(directory, { force: true, recursive: true });
		}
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
