/* * */

import { StopConnectionSchema, StopFacilitySchema } from '@tmlmobilidade/go-types-infrastructure';
import { LifecycleStatusSchema } from '@tmlmobilidade/go-types-shared';
import { z } from 'zod';

/* * */

export const InfrastructureStopsV1ExtractionPropertiesSchema = z.object({
	agency_ids: z.array(z.string()),
	connections: StopConnectionSchema.optional(),
	/** Search centre in GeoJSON order [longitude, latitude], with a fixed 100 m radius. */
	coordinates: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]).optional(),
	facilities: StopFacilitySchema.optional(),
	lifecycle_statuses: z.array(LifecycleStatusSchema).min(1),
	location_neighbourhood_ids: z.array(z.string()).optional(),
	location_primary_ids: z.array(z.string()).optional(),
	location_secondary_ids: z.array(z.string()).optional(),
	location_tertiary_ids: z.array(z.string()).optional(),
	/** Limits the export to these stops. A stop detail export sets this and may omit agencies. */
	stop_ids: z.array(z.string().min(1)).optional(),
}).superRefine((value, context) => {
	if (!value.stop_ids?.length && value.agency_ids.length < 1) {
		context.addIssue({ code: 'custom', message: 'Select at least one agency.', path: ['agency_ids'] });
	}
});

export type InfrastructureStopsV1ExtractionProperties = z.infer<typeof InfrastructureStopsV1ExtractionPropertiesSchema>;
