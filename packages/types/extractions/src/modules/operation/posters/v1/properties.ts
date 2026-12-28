/* * */

import { OperationalDateIntSchema } from '@tmlmobilidade/go-types-shared';
import { z } from 'zod';

/* * */

export const OperationPostersV1ExtractionPropertiesSchema = z.object({

	canvas_profile: z.enum(['auto', '0Master.A', '0Master.B', '0Master.C', '0Master.F']),

	filters: z.object({
		line_ids: z.array(z.string()).optional(),
		mode: z.enum(['all', 'lines', 'stops']).default('all'),
		stop_ids: z.array(z.string()).optional(),
	}),

	plan_ids: z.array(z.string()),

	start_date: OperationalDateIntSchema,

	template_dates: z.object({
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

});

export type OperationPostersV1ExtractionProperties = z.infer<typeof OperationPostersV1ExtractionPropertiesSchema>;
