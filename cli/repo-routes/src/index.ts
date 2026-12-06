#!/usr/bin/env node

import { collectModuleRoutes } from './lib/collect-module-routes.js';
import { lintRegistries } from './lib/lint-registries.js';
import { writeApiRegistry } from './lib/write-api-registry.js';
import { writePageRegistry } from './lib/write-page-registry.js';

/**
 * Entrypoint: scan modules and regenerate PAGE_REGISTRY + API_REGISTRY.
 */
async function main() {
	console.log('Generating route registries from module structure...');
	const routes = await collectModuleRoutes();
	writePageRegistry(routes);
	writeApiRegistry(routes);
	lintRegistries();
	console.log('Route registries generated successfully.');
}

await main();
