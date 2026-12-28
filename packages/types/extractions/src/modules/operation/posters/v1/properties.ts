/* * */

import { OperationalDateIntSchema } from '@tmlmobilidade/go-types-shared';
import { z } from 'zod';

/* * */

const PosterPropertiesSchema = z.object({

	agency_ids: z.array(z.string()),

	calendar_dates: z.object({
		esc_dom: OperationalDateIntSchema.nullable().default(null),
		esc_du: OperationalDateIntSchema.nullable().default(null),
		esc_sab: OperationalDateIntSchema.nullable().default(null),
		fer_dom: OperationalDateIntSchema.nullable().default(null),
		fer_du: OperationalDateIntSchema.nullable().default(null),
		fer_sab: OperationalDateIntSchema.nullable().default(null),
		ver_dom: OperationalDateIntSchema.nullable().default(null),
		ver_du: OperationalDateIntSchema.nullable().default(null),
		ver_sab: OperationalDateIntSchema.nullable().default(null),
	}),

	canvas_profile: z.enum(['auto', '0Master.A', '0Master.B', '0Master.C', '0Master.F']),

	content: z.enum(['all', 'lines', 'stops']),

	download_url: z.string().optional().nullable(),

	filter_mode: z.enum(['include', 'exclude']).optional(),

	line_ids: z.array(z.string().trim().min(1)).optional(),

	plan_ids: z.array(z.string()),

	start_date: OperationalDateIntSchema,

	stop_ids: z.array(z.string()).optional(),

}).refine(properties => properties.content !== 'lines' || !!properties.line_ids?.length, {
	message: 'Select at least one line.',
	path: ['line_ids'],
});

// Normalize older extraction properties before validating the saved filter.
export const OperationPostersV1ExtractionPropertiesSchema = z.preprocess((value) => {
	if (!value || typeof value !== 'object' || Array.isArray(value)) return value;

	const { filter_mode: filterMode, ...properties } = value as Record<string, unknown>;
	const content = properties.content === undefined ? properties.content_mode : properties.content;
	return {
		...properties,
		content,
		...(content === 'lines' && { filter_mode: filterMode ?? 'include' }),
		...(content === 'stops' && { filter_mode: filterMode === undefined ? properties.stops_mode ?? 'include' : filterMode }),
	};
}, PosterPropertiesSchema);

export type OperationPostersV1ExtractionProperties = z.infer<typeof OperationPostersV1ExtractionPropertiesSchema>;
