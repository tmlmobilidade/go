/* * */

import { type NormalizedEnvironment } from '../types/environment.js';
import { getEnvironmentValue } from './get-environment-value.js';

/**
 * Get the normalized version of the current environment value.
 * @returns The normalized environment value.
 */
export function getNormalizedEnvironment(): NormalizedEnvironment {
	// Get the current environment
	const currentEnvironment = getEnvironmentValue();
	// Normalize the environment
	if (currentEnvironment === 'prd') return 'prd';
	else if (currentEnvironment === 'dev') return 'dev';
	else return 'stg';
}
