#!/usr/bin/env node

import { runApi } from './api/run.js';
import { runAssets } from './assets/run.js';
import { runPages } from './pages/run.js';
import { collectModuleRoutes } from './shared/collect-module-routes.js';
import { lintRegistries } from './shared/lint-registries.js';
import { runSql } from './sql/run.js';

/**
 * Entrypoint: regenerate all registries or run the SQL generator on its own.
 */
async function main() {
	const [command, option, outputFile] = process.argv.slice(2);
	if (command === 'sql') {
		const checkOnly = option === '--check';
		await runSql(checkOnly, checkOnly ? outputFile : option);
		return;
	}
	if (command !== undefined) {
		throw new Error('Usage: repo-registries [sql [--check] [output_file]]');
	}

	console.log('Generating registries...');

	await runAssets();

	const routes = await collectModuleRoutes();
	runPages(routes);
	runApi(routes);

	lintRegistries();
	await runSql();
	console.log('Registries generated successfully.');
}

await main();
