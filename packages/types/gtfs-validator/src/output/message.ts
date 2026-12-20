/* * */

import { z } from 'zod';

/* * */

export const GtfsValidationOutputMessageSchema = z.object({
	message: z.string(),
	message_values: z.record(z.string(), z.string()).optional(),
	rows: z.array(z.int().positive()),
});

export type GtfsValidationOutputMessage = z.infer<typeof GtfsValidationOutputMessageSchema>;
