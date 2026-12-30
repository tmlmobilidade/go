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
		esc_dom: z.array(OperationalDateIntSchema).default([]),
		esc_du: z.array(OperationalDateIntSchema).default([]),
		esc_sab: z.array(OperationalDateIntSchema).default([]),
		fer_dom: z.array(OperationalDateIntSchema).default([]),
		fer_du: z.array(OperationalDateIntSchema).default([]),
		fer_sab: z.array(OperationalDateIntSchema).default([]),
		ver_dom: z.array(OperationalDateIntSchema).default([]),
		ver_du: z.array(OperationalDateIntSchema).default([]),
		ver_sab: z.array(OperationalDateIntSchema).default([]),
	}),

});

export type OperationPostersV1ExtractionProperties = z.infer<typeof OperationPostersV1ExtractionPropertiesSchema>;
