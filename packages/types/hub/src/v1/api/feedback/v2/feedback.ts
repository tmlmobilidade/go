/* * */

import { UnixMillisecondsSchema } from '@tmlmobilidade/go-types-shared';
import { z } from 'zod';

import { PublicFeedbackCommentSchema, PublicLineFeedbackV2SubmissionSchema, PublicStopFeedbackV2SubmissionSchema } from './submission.js';
import { validateV2ReasonsForEntity } from './validate-reasons.js';

/* * */

export const PublicFeedbackV2Schema = z.discriminatedUnion('entity_type', [
	PublicLineFeedbackV2SubmissionSchema.extend({
		comment: PublicFeedbackCommentSchema.nullable().default(null),
		created_at: UnixMillisecondsSchema,
	}),
	PublicStopFeedbackV2SubmissionSchema.omit({ agency_id: true }).extend({
		agency_id: z.null(),
		comment: PublicFeedbackCommentSchema.nullable().default(null),
		created_at: UnixMillisecondsSchema,
	}),
])
	.superRefine(validateV2ReasonsForEntity);

/* * */

export type PublicFeedbackV2 = z.infer<typeof PublicFeedbackV2Schema>;
