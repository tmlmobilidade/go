import { type RouteEntry } from '../shared/types.js';
import { writePageRegistry } from './write-page-registry.js';

/**
 * Writes PAGE_REGISTRY from collected frontend route entries.
 */
export function runPages(routes: RouteEntry[]) {
	writePageRegistry(routes);
}
