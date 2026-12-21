/* eslint-disable perfectionist/sort-objects */
/* * */

import { getTypologyDetails } from '@/versions/v29/fetchers/typology.js';
import { type GtfsV29ExportConfig } from '@/versions/v29/types.js';
import { type Agency } from '@tmlmobilidade/go-types-core';
import { GtfsStrictV29Routes, GtfsStrictV30Routes } from '@tmlmobilidade/go-types-gtfs-strict';
import { Line, pathTypeMapper, Pattern, Route, transportTypeMapper, Typology } from '@tmlmobilidade/go-types-offer';

/* * */

/**
 * Parses route data into GTFS routes.txt format
 * @param agencyData - The agency data
 * @param lineData - The line data
 * @param routeData - The route data
 * @param typologyData - The typology data
 * @returns The formatted route row
 */
export function parseRouteV30(
	agencyData: Agency,
	lineData: Line,
	routeData: Route,
	typologyData: Typology,
): GtfsStrictV30Routes {
	return {
		agency_id: agencyData.code,
		cemv_support: '0',
		continuous_drop_off: '0',
		continuous_pickup: '0',
		route_color: typologyData.color.slice(1) as GtfsStrictV30Routes['route_color'],
		route_id: routeData.code,
		route_long_name: routeData.name.replaceAll(',', '').replace(/  +/g, ' ').trim(),
		route_short_name: lineData.code.replace(/  +/g, ' ').trim(),
		route_text_color: typologyData.text_color.slice(1) as GtfsStrictV30Routes['route_text_color'],
		route_type: transportTypeMapper.toGtfs(lineData.transport_type),
	};
}

export function parseRoute(
	agencyData: Agency,
	lineData: Line,
	routeData: Route,
	typologyData: Typology,
	patternsData: Pattern[],
): GtfsStrictV29Routes {
	try {
		return {
			agency_id: agencyData.code,
			// cemv_support: '0',
			continuous_drop_off: '0',
			continuous_pickup: '0',
			route_desc: '',
			route_remarks: '',
			line_id: lineData.code,
			line_short_name: lineData.code.replace(/  +/g, ' ').trim(),
			line_long_name: lineData.name.replaceAll(',', '').replace(/  +/g, ' ').trim(),
			// line_type: getLineType(typologyData.code),
			route_id: routeData.code,
			route_short_name: lineData.code.replace(/  +/g, ' ').trim(),
			route_long_name: routeData.name.replaceAll(',', '').replace(/  +/g, ' ').trim(),
			route_type: transportTypeMapper.toGtfs(lineData.transport_type),
			route_color: typologyData.color.slice(1),
			route_text_color: typologyData.text_color.slice(1),
			route_origin: patternsData[0]?.origin || '',
			route_destination: patternsData[0]?.destination || '',
			circular: lineData.is_circular_line ? '1' : '0',
			school: lineData.is_school_line ? '1' : '0',
			path_type: pathTypeMapper.toGtfs(routeData.path_type),
		};
	} catch (error) {
		throw new Error(`Error parsing route ${routeData.code}: ${error}`, error);
	}
}

/**
 * Exports a single route to routes.txt
 * @param agencyData - The agency data
 * @param lineData - The line data
 * @param routeData - The route data
 * @param exportConfig - The export configuration
 * @param typologiesMap - Optional pre-fetched map of typologies for performance
 */
export async function exportRoute(
	agencyData: Agency,
	lineData: Line,
	routeData: Route,
	exportConfig: GtfsV29ExportConfig,
	typologiesMap?: Map<string, Typology>,
	patternsData?: Pattern[],
) {
	// Get typology details (from cache or fetch)
	const typologyData = await getTypologyDetails(lineData.typology, typologiesMap);
	if (!typologyData) {
		throw new Error(`Typology not found for line ${lineData.code}`);
	}

	const parsedRoute = exportConfig.gtfs_format === 'v30'
		? parseRouteV30(agencyData, lineData, routeData, typologyData)
		: parseRoute(agencyData, lineData, routeData, typologyData, patternsData || []);
	await exportConfig.writers.routes.write(parsedRoute);
}
