/* * */

import { getEnvironmentValue } from '@tmlmobilidade/go-consts-environment';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';

/**
 * Retrieve the user's extractions in the current environment.
 * Legacy extractions without an environment belong to production.
 * @param userId The current user's ID
 * @returns The user's extractions in this environment
 */
export async function getUserExtractions(userId: string) {
	//
	// Keep each preview separate, even when previews share the staging database.

	const currentEnvironment = getEnvironmentValue();
	const environmentFilter = currentEnvironment === 'prd'
		? { $or: [{ source_environment: 'prd' }, { source_environment: { $exists: false } }] }
		: { source_environment: currentEnvironment };

	//
	// Retrieve the user's extractions in the current environment

	return goDb.core.extractions.findMany({
		...environmentFilter,
		created_by: userId,
	});
}
