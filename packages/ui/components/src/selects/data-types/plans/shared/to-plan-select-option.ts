/* * */

import { type OperationalDateInt, type TemporalStatus } from '@tmlmobilidade/go-types-shared';
import { Dates } from '@tmlmobilidade/go-utils-dates';

import { type PlanSelectOption } from './plan-select-option';

/**
 * Converts a source object into a `PlanSelectOption`
 * suitable for use in plan pickers.
 */
export interface ToPlanSelectOptionSource {
	_id: string
	active_from: OperationalDateInt
	active_until: OperationalDateInt
	agency_id: string
	agency_name: string
	agency_short_name?: null | string
	temporal_status: TemporalStatus
}

/**
 * Plan option shared by every picker.
 * The name is the label and the id is the detail. The code stays searchable.
 */
export function toPlanSelectOption(source: ToPlanSelectOptionSource): PlanSelectOption {
	//

	const activeFromDisplay = Dates
		.fromOperationalDateInt(source.active_from, 'local')
		.toFormat('yyyy-LL-dd');

	const activeUntilDisplay = Dates
		.fromOperationalDateInt(source.active_until, 'local')
		.toFormat('yyyy-LL-dd');

	const optionLabel = `[${source._id}] ${source.agency_short_name || source.agency_name || '-'} (${activeFromDisplay})`;

	return {
		active_from: source.active_from,
		active_from_display: activeFromDisplay,
		active_until: source.active_until,
		active_until_display: activeUntilDisplay,
		agency_name: source.agency_name,
		label: optionLabel,
		temporal_status: source.temporal_status,
		value: source._id,
	};
}
