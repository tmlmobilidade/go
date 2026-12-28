/* * */

import { OperationalDateIntSchema } from '@tmlmobilidade/go-types-shared';
import { z } from 'zod';

/* * */

export const GtfsHitouchCalendarDatesSchema = z.object({
	date: OperationalDateIntSchema,
	exception_type: z.enum(['1', '2']),
	service_id: z.string(),
});

export type GtfsHitouchCalendarDates = z.output<typeof GtfsHitouchCalendarDatesSchema>;
