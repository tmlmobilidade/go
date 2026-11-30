/* * */

import { Dates } from '@tmlmobilidade/go-utils-dates';

/**
 * Generate the ZPHERES parameters file for one poster export.
 * @param activeDate - The active date to use for the parameters.
 * @returns The parameters JSON.
 */
export function generateParametersJson(activeDate?: string): string {
	//

	//
	// Check if the active date is provided.

	if (!activeDate) throw new Error('Missing active date.');

	//
	// Transform the active date to a date object.

	const date = activeDate.includes('.')
		? Dates.fromFormat(activeDate, 'dd.MM.yyyy', 'Europe/Lisbon')
		: Dates.fromOperationalDateInt(activeDate, 'Europe/Lisbon');

	//
	// Generate the parameters JSON.

	const parameters = {
		canvasId: '0Master.0',
		dateParameters: [],
		textParameters: [
			{
				id: 'Text.Validity.Date',
				value: date.toFormat('dd.MM.yyyy'),
			},
		],
	};

	//
	// Return the parameters JSON.

	return JSON.stringify(parameters, null, 2);
}
