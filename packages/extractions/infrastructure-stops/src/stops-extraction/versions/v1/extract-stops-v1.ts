/* * */

import { type AggregationPipeline } from '@tmlmobilidade/go-clients-mongo';
import { goDb } from '@tmlmobilidade/go-interfaces-godb';
import { locationPermissionMatch } from '@tmlmobilidade/go-interfaces-locationsdb';
import { authProvider } from '@tmlmobilidade/go-providers-auth';
import { type ExtractionTaskContext, type ExtractionTaskResult, type InfrastructureStopsV1Extraction, InfrastructureStopsV1ExtractionPropertiesSchema } from '@tmlmobilidade/go-types-extractions';
import { Stop } from '@tmlmobilidade/go-types-infrastructure';
import { filterPermissionResourceValues, type Permission, PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { BatchWriter } from '@tmlmobilidade/go-utils-exec';
import { stringify as csvStringify } from 'csv-stringify/sync';
import fs from 'node:fs';
import path from 'node:path';

import { filterStopsByCoordinatesRadius } from '../../../filter-stops-by-coordinates-radius.js';
import { associationsByStop, buildStopExportRows, type StopExportAssociation } from './rows.js';

/**
 * Exports the permitted stops matching the filters to stops.csv.
 * @param context The extraction task context.
 * @param extraction The extraction to run.
 */
export async function extractInfrastructureStopsV1(context: ExtractionTaskContext, extraction: InfrastructureStopsV1Extraction): Promise<ExtractionTaskResult> {
	//

	const validatedProperties = InfrastructureStopsV1ExtractionPropertiesSchema.parse(extraction.properties);

	//
	// Adjust properties to match user permissions

	const userPermissions = await authProvider.getPermissionsFromUserId(extraction.created_by);

	const locationAccess = PermissionCatalog.getPermissionResourceAccess({
		checks: [{ action: PermissionCatalog.all.stops.actions.read, scope: PermissionCatalog.all.stops.scope }],
		permissions: userPermissions,
		resource_key: 'location_ids',
	});

	validatedProperties.agency_ids = filterPermissionResourceValues<string>({
		action: 'read',
		permissions: userPermissions,
		resourceKey: 'agency_ids',
		scope: 'stops',
		values: validatedProperties.agency_ids,
	});

	//
	// A stop-detail export may omit agencies. Still limit it to agencies the user can read.

	if (validatedProperties.stop_ids?.length && !validatedProperties.agency_ids.length) {
		const agencyAccess = PermissionCatalog.getPermissionResourceAccess({
			checks: [{ action: PermissionCatalog.all.stops.actions.read, scope: PermissionCatalog.all.stops.scope }],
			permissions: userPermissions,
			resource_key: 'agency_ids',
		});
		if (!agencyAccess.allowAll) validatedProperties.agency_ids = agencyAccess.values;
	}

	//
	// Build aggregation pipeline

	const pipeline: AggregationPipeline<Stop> = [
		{
			$match: {
				...(locationAccess.allowAll ? {} : locationPermissionMatch(locationAccess.values)),
				...(validatedProperties.stop_ids?.length ? { _id: { $in: validatedProperties.stop_ids } } : {}),
				...(validatedProperties.agency_ids?.length ? { 'flags.agency_ids': { $in: validatedProperties.agency_ids ?? [] } } : {}),
				...(validatedProperties.location_primary_ids?.length ? { 'location.primary.osm_id': { $in: validatedProperties.location_primary_ids?.map(Number) ?? [] } } : {}),
				...(validatedProperties.location_secondary_ids?.length ? { 'location.secondary.osm_id': { $in: validatedProperties.location_secondary_ids?.map(Number) ?? [] } } : {}),
				...(validatedProperties.location_tertiary_ids?.length ? { 'location.tertiary.osm_id': { $in: validatedProperties.location_tertiary_ids?.map(Number) ?? [] } } : {}),
			},
		},
		{ $sort: { created_at: -1 } },
	];

	const permittedStops = await goDb.infrastructure.stops.aggregate(pipeline);

	//
	// Apply the coordinate radius to the permitted stops

	const matchingStops = filterStopsByCoordinatesRadius(permittedStops, validatedProperties.coordinates);
	const associations = await loadAssociationsByStop(matchingStops.map(foundStop => foundStop._id), userPermissions);

	const fileName = `infrastructure-stops-v1-${extraction._id}.csv`;

	const writer = new BatchWriter({
		batch_size: 100_000,
		insertFn: async (data) => {
			const filePath = path.join(context.output_path, fileName);
			const fileAlreadyExists = fs.existsSync(filePath);
			const csvData = csvStringify(data, { header: !fileAlreadyExists });
			fs.appendFileSync(filePath, csvData, { encoding: 'utf-8', flush: true });
		},
		title: 'infrastructure_stops_v1',
	});

	//
	// Parse matching stops into CSV

	for (const foundStop of matchingStops) {
		for (const outputRow of buildStopExportRows(foundStop, associations.get(foundStop._id) ?? [])) {
			await writer.write(outputRow);
		}
	}

	await writer.flush();
}

/**
 * Loads line, route, and pattern columns for the exported stops.
 * Patterns whose parent line the user cannot read are omitted, matching the stop detail patterns list.
 * ponytail: one query per collection; batch the $in lookups if an export exceeds Mongo's query size.
 * @param stopIds Stop ids included in this export.
 * @param permissions Permissions of the user who requested the export.
 */
async function loadAssociationsByStop(stopIds: string[], permissions: Permission[]): Promise<Map<string, StopExportAssociation[]>> {
	if (!stopIds.length) return new Map();

	const lineAgencyReadAccess = PermissionCatalog.getPermissionResourceAccess({
		checks: [{ action: PermissionCatalog.all.lines.actions.read, scope: PermissionCatalog.all.lines.scope }],
		permissions,
		resource_key: 'agency_ids',
	});

	if (!lineAgencyReadAccess.allowAll && !lineAgencyReadAccess.values.length) return new Map();

	const stopIdSet = new Set(stopIds);
	const patterns = await goDb.offer.patterns.findMany({ 'path.stop_id': { $in: stopIds } }, {
		projection: { '_id': 1, 'code': 1, 'headsign': 1, 'line_id': 1, 'path.stop_id': 1, 'route_id': 1 },
	});

	if (!patterns.length) return new Map();

	const permittedAgencyFilter = lineAgencyReadAccess.allowAll ? {} : { agency_id: { $in: lineAgencyReadAccess.values } };
	const readableLines = await goDb.offer.lines.findMany({
		_id: { $in: [...new Set(patterns.map(pattern => pattern.line_id))] },
		...permittedAgencyFilter,
	}, { projection: { _id: 1, code: 1, name: 1 } });

	const readableLineIds = new Set(readableLines.map(line => line._id));
	const visiblePatterns = patterns.filter(pattern => readableLineIds.has(pattern.line_id));
	if (!visiblePatterns.length) return new Map();

	const routes = await goDb.offer.routes.findMany({
		_id: { $in: [...new Set(visiblePatterns.map(pattern => pattern.route_id))] },
	}, { projection: { _id: 1, code: 1, name: 1 } });

	return associationsByStop(
		visiblePatterns.map(pattern => ({
			line_id: pattern.line_id,
			pattern_code: pattern.code,
			pattern_headsign: pattern.headsign,
			pattern_id: pattern._id,
			route_id: pattern.route_id,
			stop_ids: [...new Set((pattern.path ?? []).map(item => item.stop_id).filter(stopId => stopIdSet.has(stopId)))],
		})),
		new Map(readableLines.map(line => [line._id, { code: line.code, name: line.name }])),
		new Map(routes.map(route => [route._id, { code: route.code, name: route.name }])),
	);
}
