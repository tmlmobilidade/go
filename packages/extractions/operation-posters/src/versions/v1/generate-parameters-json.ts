/* * */

import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';
import { Dates } from '@tmlmobilidade/go-utils-dates';

/**
 * Generate the ZPHERES parameters file for one poster export.
 * @param startDate - The start date to display on the poster.
 * @returns The parameters JSON.
 */
export function generateParametersJson(startDate?: OperationalDateInt): string {
	//

	//
	// Check if the start date is provided.

	if (!startDate) throw new Error('Missing start date.');

	//
	// Transform the start date to a formatted string.

	const formattedStartDate = Dates.fromOperationalDateInt(startDate, 'Europe/Lisbon').toFormat('dd.MM.yyyy');

	//
	// Generate the parameters JSON.

	const parameters = {
		canvasId: '0Master.0',
		dateParameters: [],
		textParameters: [
			{
				id: 'Text.Validity.Date',
				value: formattedStartDate,
			},
		],
	};

	//
	// Return the parameters JSON.

	return JSON.stringify(parameters, null, 2);
}
