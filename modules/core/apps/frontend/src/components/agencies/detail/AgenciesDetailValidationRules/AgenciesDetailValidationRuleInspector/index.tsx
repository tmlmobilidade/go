'use client';

import { CloseButton } from '@tmlmobilidade/ui';
import { IdTag, Label, Section } from '@tmlmobilidade/go-ui-components';

import { AgenciesDetailValidationRuleDependencies } from '../AgenciesDetailValidationRuleDependencies';
import { AgenciesDetailValidationRuleModifier } from '../AgenciesDetailValidationRuleModifier';
import { useAgenciesDetailValidationRulesContext } from '../AgenciesDetailValidationRules.context';
import { AgenciesDetailValidationRuleSeverity } from '../AgenciesDetailValidationRuleSeverity';

/* * */

export function AgenciesDetailValidationRuleInspector() {
	//

	//
	// A. Setup variables

	const agenciesDetailValidationRulesContext = useAgenciesDetailValidationRulesContext();

	//
	// B. Render components

	if (!agenciesDetailValidationRulesContext.data.selectedEntry) return null;

	return (
		<Section key={agenciesDetailValidationRulesContext.data.selectedEntry.ruleId} gap="md" padding="none">
			<Section flexDirection="row" justifyContent="space-between">
				<CloseButton onClick={() => agenciesDetailValidationRulesContext.actions.selectRule(undefined)} type="close" />
				<IdTag id={agenciesDetailValidationRulesContext.data.selectedEntry.ruleId} copyOnClick />
			</Section>
			<AgenciesDetailValidationRuleSeverity />
			<AgenciesDetailValidationRuleDependencies />
			<AgenciesDetailValidationRuleModifier />
		</Section>
	);
}
