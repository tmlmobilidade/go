/* * */

import { getNormalizedEnvironment } from '@tmlmobilidade/go-consts-environment';

/**
 * Get the coordinator URL for the given endpoint.
 * @param endpoint The endpoint to get the coordinator URL for.
 * @returns The coordinator URL for the given endpoint.
 */
export function getCoordinatorUrl(endpoint: 'plans' | 'ride-matches' | 'rides'): string {
	//

	const currentEnvironment = getNormalizedEnvironment();

	if (currentEnvironment === 'dev') return `http://localhost:5050/${endpoint}`;

	return `http://${currentEnvironment}-operation-rides-coordinator.${currentEnvironment}-operation.svc.cluster.local/${endpoint}`;
}
