/* * */

import { type IndexDescriptionInfo, type IndexDirection, type IndexOptions, type IndexSpecification } from 'mongodb';

import { type SimplifiedMongoIndex } from '../types/index.js';

/**
 * Prepares MongoDB index options by extracting relevant properties
 * from a simplified index description. This function ensures that
 * only valid options are included when creating indexes in MongoDB.
 * @param idx A simplified index description defined by the user.
 * @returns An object containing valid MongoDB index options based on the provided description.
 */
export function prepareMongoIndexOptions<T>(idx: SimplifiedMongoIndex<T>): IndexOptions {
	const result: IndexOptions = {};
	if (idx.expireAfterSeconds !== undefined) result.expireAfterSeconds = idx.expireAfterSeconds;
	if (idx.sparse !== undefined) result.sparse = idx.sparse;
	if (idx.unique !== undefined) result.unique = idx.unique;
	return result;
}

/**
 * A single tuple and a list of field names can both be two-element arrays.
 */
function isIndexTuple(key: IndexSpecification): key is [string, IndexDirection] {
	if (!Array.isArray(key) || key.length !== 2 || typeof key[0] !== 'string') return false;
	const direction = key[1];
	return typeof direction === 'number' || direction === '2d' || direction === '2dsphere' || direction === 'text' || direction === 'geoHaystack';
}

/**
 * Extracts the ordered keys from an index specification, preserving the order of compound keys.
 * Preserve compound key order when comparing driver specifications with listIndexes results.
 * @param key The index specification to extract ordered keys from.
 * @returns An array of tuples representing the ordered keys and their directions.
 */
function orderedKeys(key: IndexSpecification): [string, IndexDirection][] {
	if (typeof key === 'string') return [[key, 1]];
	if (key instanceof Map) return [...key];
	if (isIndexTuple(key)) return [key];
	if (!Array.isArray(key)) return Object.entries(key);

	return key.flatMap(field => orderedKeys(field));
}

/**
 * Compare ordered keys and the index options managed by GO.
 * @param a The first index description to compare.
 * @param b The second index description to compare.
 * @returns A boolean indicating whether the two indexes are considered the same based on their keys and options.
 */
export function isSameIndex<T>(a: IndexDescriptionInfo | SimplifiedMongoIndex<T>, b: IndexDescriptionInfo | SimplifiedMongoIndex<T>): boolean {
	if (Boolean(a.unique) !== Boolean(b.unique)) return false;
	if (Boolean(a.sparse) !== Boolean(b.sparse)) return false;
	if ((a.expireAfterSeconds ?? undefined) !== (b.expireAfterSeconds ?? undefined)) return false;

	return JSON.stringify(orderedKeys(a.key)) === JSON.stringify(orderedKeys(b.key));
}
