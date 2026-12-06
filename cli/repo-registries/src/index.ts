#!/usr/bin/env node

import { runApi } from './api/run.js';
import { runAssets } from './assets/run.js';
import { runPages } from './pages/run.js';
import { collectModuleRoutes } from './shared/collect-module-routes.js';
import { lintRegistries } from './shared/lint-registries.js';

/**
 * Entrypoint: regenerate asset, page and API registries.
 */
async function main() {
	console.log('Generating registries...');

	await runAssets();

	const routes = await collectModuleRoutes();
	runPages(routes);
	runApi(routes);

	lintRegistries();
	console.log('Registries generated successfully.');
}

await main();
