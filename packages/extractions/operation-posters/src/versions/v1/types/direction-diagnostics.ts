/* * */

export interface DiagnosticTrip {
	route_id: string
	shape_id: string
	stop_times: { stop_id: string, stop_sequence: number }[]
}

export interface DirectionDiagnostic {
	decision: 'reference' | 'reverse_order' | 'review' | 'same_order'
	needs_review: boolean
	proposed_direction_id: 0 | 1
	reference_variant_id: string
	review_reason: string
	route_id: string
	shared_stops: string
	variant_id: string
}
