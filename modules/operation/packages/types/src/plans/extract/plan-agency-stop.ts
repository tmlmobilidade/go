/* * */

export interface PlanAgencyStop {
	_id: string
	flags: { agency_ids: string[], stop_id: string }[]
	name: string
}
