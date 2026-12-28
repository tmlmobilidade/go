/* * */

import { OperationalDateIntSchema } from '@tmlmobilidade/go-types-shared';
import { z } from 'zod';

/* * */

/**
 * @deprecated Use the `GtfsHitouchCalendarDatesSchema` instead.
 */
export const CalendarDatesSchema = z.object({
	date: OperationalDateIntSchema,
	exception_type: z.enum(['1', '2']),
	service_id: z.string(),
});

/**
 * @deprecated Use the `GtfsHitouchCalendarDates` instead.
 */
export type CalendarDates = z.output<typeof CalendarDatesSchema>;
