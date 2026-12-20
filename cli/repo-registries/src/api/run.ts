import { type RouteEntry } from '../shared/types.js';
import { writeApiRegistry } from './write-api-registry.js';

/**
 * Writes API_REGISTRY from collected API route entries.
 */
export function runApi(routes: RouteEntry[]) {
	writeApiRegistry(routes);
}
