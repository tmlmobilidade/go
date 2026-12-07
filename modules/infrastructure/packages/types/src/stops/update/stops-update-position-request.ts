/* * */

import { StopPositionSchema } from '@tmlmobilidade/go-types-infrastructure';
import { z } from 'zod';

/* * */

export const StopsUpdatePositionRequestSchema = z.object({
	stop_position: StopPositionSchema.pick({ latitude: true, longitude: true }).nullable(),
});

export type StopsUpdatePositionRequest = z.infer<typeof StopsUpdatePositionRequestSchema>;
