import { GtfsValidationRuleCompareModifierSchema, GtfsValidationRuleOptionsModifierSchema, GtfsValidationRuleSchema } from '@tmlmobilidade/go-types-gtfs-validator';

import { getAgenciesDetailValidationRules } from '../../get-agencies-detail-validation-rules';
import { type AgenciesDetailValidationRule } from '../types';

/* * */

// The editor can hold legacy rules that need a severity or modifier before saving.
const ClipboardRulesSchema = GtfsValidationRuleSchema.extend({
	compare: GtfsValidationRuleCompareModifierSchema.shape.values.optional(),
	options: GtfsValidationRuleOptionsModifierSchema.shape.values.optional(),
	severity: GtfsValidationRuleSchema.shape.severity.optional(),
}).array();

/* * */

export function parseAgenciesDetailValidationRulesClipboard(text: string): AgenciesDetailValidationRule[] | undefined {
	let input: unknown;
	try {
		input = JSON.parse(text);
	} catch {
		return;
	}

	const parsed = ClipboardRulesSchema.safeParse(input);
	if (!parsed.success) return;
	if (new Set(parsed.data.map(rule => rule.rule_id)).size !== parsed.data.length) return;
	return getAgenciesDetailValidationRules(parsed.data);
}
