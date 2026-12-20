/* * */

import { type EnvironmentValue } from '../types/environment.js';

/**
 * Get the current environment value from server-side `ENVIRONMENT`
 * or client-side `NEXT_PUBLIC_ENVIRONMENT` variables.
 * If no environment value is found, returns `dev`.
 * @returns The current environment value.
 */
export function getEnvironmentValue(): EnvironmentValue {
	// Prefer server-side environment variable
	if (process.env.ENVIRONMENT) return process.env.ENVIRONMENT;
	// Fallback to client-side environment variable
	if (process.env.NEXT_PUBLIC_ENVIRONMENT) return process.env.NEXT_PUBLIC_ENVIRONMENT;
	// Fallback to development
	return 'dev';
}
