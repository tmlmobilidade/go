/* * */

import { type GtfsStrictV30StopTimes, type GtfsStrictV30Trips } from '@tmlmobilidade/go-types-gtfs-strict';
import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';

/**
 * A PDF status configuration.
 * */
export interface PDFStatus {
	[key: string]: unknown
	downloadLink?: string
	status: string
}

/**
 * A token response configuration.
 * */
export interface TokenResponse {
	access_token: string
	expires_in: number
}

/**
 * A GTFS date configuration.
 * */
export interface GtfsDate {
	day_type: '1' | '2' | '3'
	year_period: YearPeriodCMConfig
}

/**
 * A day type configuration.
 * */
export interface DayTypeConfig {
	_id: string
	day_type: GtfsDate['day_type']
	index: number
	name: string
}

/**
 * A year period configuration.
 * */
export interface YearPeriodCMConfig {
	code: string
	name: string
}

/**
 * A section of a year period with its three ordered day types.
 * */
export interface PosterPeriodSection {
	day_types: (DayTypeConfig & { service_ids: string[] })[]
	first_date: OperationalDateInt
	year_period: YearPeriodCMConfig
}

/**
 * A calendar service configuration.
 * */
export interface CalendarService extends GtfsDate {
	_id: string
	dates: OperationalDateInt[]
}

/**
 * A trip group configuration.
 * */
export interface TripGroup {
	serviceIds: Set<string>
	stopTimes: GtfsStrictV30StopTimes[]
	trip: GtfsStrictV30Trips
	tripIds: string[]
}

/**
 * A date group configuration.
 * */
export interface DateGroup extends GtfsDate {
	dates: Set<OperationalDateInt>
}

/**
 * A stop canvas group configuration.
 * */
export interface StopCanvasGroup {
	directions: Set<number>
	routes: Set<string>
	stopCount: number
}

/**
 * A stop route direction configuration.
 * */
export interface StopRouteDirection {
	direction_id: number
	route_id: string
	stop_count: number
	stop_id: string
}

/**
 * A writer options configuration.
 * */
export interface PosterWriterOptions<T> {
	batch_size?: number
	fields?: Extract<keyof T, string>[]
	include_bom?: boolean
	newline?: string
	quotes?: Papa.UnparseConfig['quotes']
}

/**
 * Source trip fields used to compare stop order across shapes.
 */
export interface DiagnosticTrip {
	route_id: string
	shape_id: string
	stop_times: { stop_id: string, stop_sequence: number }[]
}

/**
 * Ordered stops and any sequence issue shared by trips with the same shape.
 */
export interface DirectionVariant {
	id: string
	reason: string
	stops: string[]
}

/**
 * One row of the direction report for a poster route variant.
 */
export interface DirectionDiagnostic {
	decision: 'reference' | 'reverse_order' | 'review' | 'same_order'
	proposed_direction_id: 0 | 1
	route_id: string
	shared_stops: string
}
