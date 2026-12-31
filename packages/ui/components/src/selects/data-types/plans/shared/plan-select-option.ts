/* * */

import { type OperationalDateInt, type TemporalStatus } from '@tmlmobilidade/go-types-shared';

/**
 * The type of the plan select option used in plan pickers.
 */
export interface PlanSelectOption {
	active_from: OperationalDateInt
	active_from_display: string
	active_until: OperationalDateInt
	active_until_display: string
	agency_name: string
	label: string
	temporal_status: TemporalStatus
	value: string
}
