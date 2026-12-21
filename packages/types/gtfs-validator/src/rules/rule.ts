/* * */

import { SeverityStatusValues } from '@tmlmobilidade/go-types-shared';
import { z } from 'zod';

/* * */

export const GtfsValidatorRuleSeverityValues = [...SeverityStatusValues, 'forbidden'] as const;
export const GtfsValidatorRuleSeveritySchema = z.string().toLowerCase().pipe(z.enum(GtfsValidatorRuleSeverityValues));

export type GtfsValidationRuleSeverity = z.infer<typeof GtfsValidatorRuleSeveritySchema>;

export const GtfsValidationRuleOptionsModifierSchema = z.strictObject({
	type: z.literal('options'),
	values: z.array(z.string()),
});

export const GtfsValidationRuleCompareModifierSchema = z.strictObject({
	type: z.literal('compare'),
	values: z.array(z.strictObject({ key: z.string(), value: z.string() })),
});

export const GtfsValidationRuleIntegerModifierSchema = z.strictObject({
	type: z.literal('integer'),
	value: z.int().nonnegative(),
});

export const GtfsValidationRuleStringModifierSchema = z.strictObject({
	type: z.literal('string'),
	value: z.string(),
});

export const GtfsValidationRuleModifierSchema = z.discriminatedUnion('type', [
	GtfsValidationRuleOptionsModifierSchema,
	GtfsValidationRuleCompareModifierSchema,
	GtfsValidationRuleIntegerModifierSchema,
	GtfsValidationRuleStringModifierSchema,
]);

export type GtfsValidationRuleModifier = z.infer<typeof GtfsValidationRuleModifierSchema>;

// Resolve implementations in the validator so unknown IDs become report findings.
const configuredRuleIdSchema = z.string().min(1).toLowerCase();

export const GtfsValidationRuleSchema = z.strictObject({
	depends_on: z.array(configuredRuleIdSchema).default([]),
	modifiers: GtfsValidationRuleModifierSchema.optional(),
	rule_id: configuredRuleIdSchema,
	severity: GtfsValidatorRuleSeveritySchema,
});

export type GtfsValidationRule = z.infer<typeof GtfsValidationRuleSchema>;

export const GtfsValidatorRulesSchema = GtfsValidationRuleSchema.array().superRefine((rules, context) => {
	const ids = new Set<GtfsValidationRule['rule_id']>();
	for (const [index, { rule_id: ruleId }] of rules.entries()) {
		if (ids.has(ruleId)) context.addIssue({ code: 'custom', message: `Duplicate rule ID: ${ruleId}`, path: [index, 'rule_id'] });
		ids.add(ruleId);
	}
});
