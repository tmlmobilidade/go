/* * */

import { z } from 'zod';

import { PublicFeedbackEntityTypeSchema } from '../v1/entity-type.js';
import { PublicFeedbackMoodSchema } from '../v1/mood.js';
import { PublicFeedbackV2ReasonSchema } from './reason.js';
import { validateV2ReasonsForEntity } from './validate-reasons.js';

/* * */

export const PUBLIC_FEEDBACK_V2_REASON_SELECTION_LIMIT = 4;

export const PUBLIC_FEEDBACK_V2_COMMENT_MAX_LENGTH = 50;

export const PublicFeedbackCommentSchema = z.string().trim().max(PUBLIC_FEEDBACK_V2_COMMENT_MAX_LENGTH);

const PublicFeedbackV2SubmissionBaseSchema = z.object({
	comment: PublicFeedbackCommentSchema.optional(),
	entity_id: z.string().min(1),
	mood: PublicFeedbackMoodSchema,
	reasons: z.array(PublicFeedbackV2ReasonSchema).max(PUBLIC_FEEDBACK_V2_REASON_SELECTION_LIMIT),
	schema_version: z.literal('v2'),
});

export const PublicLineFeedbackV2SubmissionSchema = PublicFeedbackV2SubmissionBaseSchema.extend({
	agency_id: z.string().min(1),
	entity_type: z.literal(PublicFeedbackEntityTypeSchema.enum.line),
});

export const PublicStopFeedbackV2SubmissionSchema = PublicFeedbackV2SubmissionBaseSchema.extend({
	agency_id: z.never().optional(),
	entity_type: z.literal(PublicFeedbackEntityTypeSchema.enum.stop),
});

const PublicFeedbackV2SubmissionUnionSchema = z.discriminatedUnion('entity_type', [
	PublicLineFeedbackV2SubmissionSchema,
	PublicStopFeedbackV2SubmissionSchema,
]);

export const PublicFeedbackV2SubmissionSchema = PublicFeedbackV2SubmissionUnionSchema.superRefine(validateV2ReasonsForEntity);

/* * */

export type PublicFeedbackV2Submission = z.infer<typeof PublicFeedbackV2SubmissionSchema>;
