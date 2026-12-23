/* * */

import { MongoDatabaseClient } from '@tmlmobilidade/go-clients-mongo';
import { PostgresDatabaseClient } from '@tmlmobilidade/go-clients-postgres';
import { Logger } from '@tmlmobilidade/go-utils-telemetry';
import { parseArgs } from 'node:util';

import { migrateSchoolsTask } from './tasks/migrate-schools.js';

/* * */

/**
 * Migrates the school documents imported from CM to the current SchoolSchema.
 */
async function main() {
	//

	//
	// Parse options and initialize the logger

	const { values } = parseArgs({
		options: {
			'dry-run': { default: false, type: 'boolean' },
			'help': { type: 'boolean' },
		},
	});

	if (values.help) {
		console.log(`Migrate schools to the current SchoolSchema

For every school document:
  - splits coordinates [lat, lon] into latitude and longitude;
  - resolves location from the coordinates with the locations provider;
  - converts validation_date from Unix milliseconds to an OperationalDateInt (yyyyMMdd);
  - removes coordinates, is_active and the old administrative text fields.
Schools without coordinates are reported and left unchanged.
Every school is validated with SchoolSchema after the migration and failures are reported.

Usage (from the repository root, using staging configuration):
  npm run helper:infrastructure:migrate-schools -- [--dry-run]

Options:
  --dry-run   Resolve and validate every school without writing changes.
  --help      Show this help. No database connection is required.`);
		return;
	}

	Logger.init();

	//
	// Run the migration task

	await migrateSchoolsTask({ dryRun: values['dry-run'] });
}

/* * */

try {
	await main();
} catch (error) {
	Logger.error(error instanceof Error ? error : new Error(String(error)));
	process.exitCode = 1;
} finally {
	await Promise.all([MongoDatabaseClient.disconnectAll(), PostgresDatabaseClient.disconnectAll()]);
}
