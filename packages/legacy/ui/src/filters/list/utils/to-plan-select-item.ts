/* * */

import { type TemporalStatus } from '@tmlmobilidade/go-types-shared';

/* * */

interface PlanOptionSource {
	_id: string
	agency_id: string
	agency_name?: string
	agency_short_name?: string
	temporal_status?: TemporalStatus
	valid_from?: string
	valid_until?: string
}

interface PlanSelectItem {
	description?: string
	keywords?: string
	label: string
	value: string
}

/**
 * Plan option shared by every picker.
 * The name is the label and the id is the detail. The code stays searchable.
 */
export function toPlanSelectItem(plan: PlanOptionSource): PlanSelectItem {
	return {
		// Description should be the plan code and the ID
		description: `[${plan._id}] [${plan._id}]`,
		// Keywords should be the ID, code, short name and name of the plan
		keywords: [plan._id, plan._id, plan._id, plan._id].filter(Boolean).join(' '),
		// Label should be the plan name
		label: plan._id,
		// Value should be the plan ID
		value: plan._id,
	};
}
