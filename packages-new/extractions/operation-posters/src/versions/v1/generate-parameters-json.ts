/* * */

import { OperationalDateInt } from '@tmlmobilidade/go-types-shared';

/**
 * Generate the ZPHERES parameters file for one poster export.
 * @param activeDate - The active date to use for the parameters.
 * @returns The parameters JSON.
 */
export function generateParametersJson(startDate?: OperationalDateInt): string {
	//

	//
	// Check if the active date is provided.

	if (!startDate) throw new Error('Missing start date.');

	//
	// Generate the parameters JSON.

	const parameters = {
		canvasId: '0Master.0',
		dateParameters: [],
		textParameters: [
			{
				id: 'Text.Validity.Date',
				value: startDate.toString(),
			},
		],
	};

	//
	// Return the parameters JSON.

	return JSON.stringify(parameters, null, 2);
}
