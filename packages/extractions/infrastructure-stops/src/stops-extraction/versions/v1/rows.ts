/* * */

import { type InfrastructureStopsV1OutputRow, InfrastructureStopsV1OutputRowSchema } from './types.js';

/* * */

export interface StopExportSource {
	_id: string
	flags?: { agency_ids: string[], stop_id: string }[]
	latitude: number
	legacy_ids?: string[]
	longitude: number
	name: string
}

export interface StopPatternLink {
	line_id: string
	pattern_code: string
	pattern_headsign: string
	pattern_id: string
	route_id: string
	stop_ids: string[]
}

export interface StopExportAssociation {
	line_code: string
	line_id: string
	line_name: string
	pattern_code: string
	pattern_headsign: string
	pattern_id: string
	route_code: string
	route_id: string
	route_name: string
}

const EMPTY_ASSOCIATION: StopExportAssociation = {
	line_code: '',
	line_id: '',
	line_name: '',
	pattern_code: '',
	pattern_headsign: '',
	pattern_id: '',
	route_code: '',
	route_id: '',
	route_name: '',
};

/* * */

/**
 * Groups each pattern under every stop it visits.
 * A missing line or route keeps the ids and leaves the name and code blank.
 * @param links Patterns already limited to stops in this export.
 * @param lines Lines the requester is allowed to read, keyed by id.
 * @param routes Routes referenced by those patterns, keyed by id.
 */
export function associationsByStop(links: StopPatternLink[], lines: ReadonlyMap<string, { code: string, name: string }>, routes: ReadonlyMap<string, { code: string, name: string }>): Map<string, StopExportAssociation[]> {
	const grouped = new Map<string, Map<string, StopExportAssociation>>();

	for (const link of links) {
		const line = lines.get(link.line_id);
		const route = routes.get(link.route_id);
		const association: StopExportAssociation = {
			line_code: line?.code ?? '',
			line_id: link.line_id,
			line_name: line?.name ?? '',
			pattern_code: link.pattern_code,
			pattern_headsign: link.pattern_headsign,
			pattern_id: link.pattern_id,
			route_code: route?.code ?? '',
			route_id: link.route_id,
			route_name: route?.name ?? '',
		};

		for (const stopId of new Set(link.stop_ids)) {
			const byPattern = grouped.get(stopId) ?? new Map<string, StopExportAssociation>();
			byPattern.set(link.pattern_id, association);
			grouped.set(stopId, byPattern);
		}
	}

	const result = new Map<string, StopExportAssociation[]>();
	for (const [stopId, byPattern] of grouped) {
		result.set(stopId, [...byPattern.values()].sort(compareAssociations));
	}
	return result;
}

/**
 * One CSV row per associated pattern. A stop with none still produces one row with blank association columns.
 * @param stop The stop metadata to repeat on every row.
 * @param associations Associated lines, routes, and patterns, already sorted.
 */
export function buildStopExportRows(stop: StopExportSource, associations: StopExportAssociation[]): InfrastructureStopsV1OutputRow[] {
	const formattedFlags: string[] = [];
	for (const flag of stop.flags ?? []) {
		for (const flagAgencyId of flag.agency_ids) {
			formattedFlags.push(`${flagAgencyId}:${flag.stop_id}`);
		}
	}

	const metadata = {
		flags: formattedFlags.join('|'),
		legacy_ids: (stop.legacy_ids ?? []).join('|'),
		stop_code: stop._id,
		stop_id: stop._id,
		stop_lat: stop.latitude,
		stop_lon: stop.longitude,
		stop_name: stop.name,
	};

	return (associations.length ? associations : [EMPTY_ASSOCIATION]).map(association => InfrastructureStopsV1OutputRowSchema.parse({
		...metadata,
		...association,
	}));
}

/* * */

function compareAssociations(left: StopExportAssociation, right: StopExportAssociation): number {
	const line = left.line_code.localeCompare(right.line_code);
	if (line !== 0) return line;
	const route = left.route_code.localeCompare(right.route_code);
	if (route !== 0) return route;
	const pattern = left.pattern_code.localeCompare(right.pattern_code);
	if (pattern !== 0) return pattern;
	return left.pattern_id.localeCompare(right.pattern_id);
}
