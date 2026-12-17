import { z } from 'zod';

import { ArrivalSubscriptionMeasureSchema } from './arrival-subscription-measure.js';
import { ArrivalSubscriptionWeekdaysSchema, ArrivalSubscriptionWindowSchema } from './arrival-subscription-schedule.js';

/** Pattern identifier qualified by its source: [source]pattern_id. */
export const ArrivalSubscriptionPatternIdSchema = z.string().regex(/^\[[^[\]\s]+\]\S+$/);

/** Criteria evaluated against calculated arrivals before a callback is queued. */
export const ArrivalSubscriptionCriteriaSchema = z.strictObject({
	arrival_window: ArrivalSubscriptionWindowSchema,
	measure: ArrivalSubscriptionMeasureSchema,
	pattern_id: ArrivalSubscriptionPatternIdSchema,
	stop_id: z.string().min(1),
	weekdays: ArrivalSubscriptionWeekdaysSchema,
});

export type ArrivalSubscriptionCriteria = z.infer<typeof ArrivalSubscriptionCriteriaSchema>;
