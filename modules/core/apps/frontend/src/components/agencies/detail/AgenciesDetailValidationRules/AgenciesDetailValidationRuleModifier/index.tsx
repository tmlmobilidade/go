'use client';

import { Select } from '@tmlmobilidade/go-ui-components';
import { KeyValueListInput, Label, NumberInput, Section, TagsInput, TextInput } from '@tmlmobilidade/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import styles from './styles.module.css';

import { useAgenciesDetailValidationRulesContext } from '../AgenciesDetailValidationRules.context';
import { useAgenciesDetailValidationRuleModifier } from './use-agencies-detail-validation-rule-modifier';

/* * */

export function AgenciesDetailValidationRuleModifier() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const { data: { selectedEntry } } = useAgenciesDetailValidationRulesContext();
	const { canEdit, hasConflictingModifiers, isReplacingModifier, modifier, setModifier, setType } = useAgenciesDetailValidationRuleModifier();
	const [integerDraft, setIntegerDraft] = useState<string>();
	const integerLabel = t('agencies:detail.AgenciesDetailValidationRuleModifier.integer');
	const optionsLabel = t('agencies:detail.AgenciesDetailValidationRuleModifier.options');
	const options = [
		{ disabled: hasConflictingModifiers, label: t('agencies:detail.AgenciesDetailValidationRuleModifier.none'), value: 'none' },
		{ label: optionsLabel, value: 'options' },
		{ label: t('agencies:detail.AgenciesDetailValidationRuleModifier.compare'), value: 'compare' },
		{ label: integerLabel, value: 'integer' },
		{ label: t('agencies:detail.AgenciesDetailValidationRuleModifier.string'), value: 'string' },
	];

	//
	// B. Handle actions

	const handleTypeChange = (type: null | string) => {
		setIntegerDraft(undefined);
		setType(type);
	};

	const handleIntegerChange = (value: number | string) => {
		if (typeof value === 'string') {
			setIntegerDraft(value);
			return;
		}
		if (!Number.isSafeInteger(value) || value < 0) return;
		setIntegerDraft(undefined);
		setModifier({ type: 'integer', value });
	};

	//
	// C. Render components

	return (
		<div className={styles.modifier}>
			<Section gap="sm" padding="none">
				<Select
					clearable={false}
					data={options}
					description={hasConflictingModifiers ? t('agencies:detail.AgenciesDetailValidationRuleModifier.legacy_modifiers') : undefined}
					label={t('agencies:detail.AgenciesDetailValidationRuleModifier.label')}
					onChange={handleTypeChange}
					placeholder={t('agencies:detail.AgenciesDetailValidationRuleModifier.choose')}
					readOnly={!canEdit}
					searchable={false}
					size="sm"
					value={modifier?.type ?? (hasConflictingModifiers ? null : 'none')}
					w="100%"
				/>
				{isReplacingModifier && <Label size="sm" variant="muted">{t('agencies:detail.AgenciesDetailValidationRuleModifier.pending')}</Label>}
				{modifier && (
					<div className={styles.values}>
						{modifier.type === 'options' && (
							<TagsInput
								aria-label={optionsLabel}
								onChange={values => setModifier({ type: 'options', values })}
								placeholder={t('agencies:detail.AgenciesDetailValidationRuleModifier.options_placeholder')}
								readOnly={!canEdit}
								size="sm"
								splitChars={[' ', ',', ';', '|']}
								value={modifier.values}
								w="100%"
							/>
						)}
						{modifier.type === 'compare' && (
							<KeyValueListInput
								ariaLabel={selectedEntry?.ruleId}
								readOnly={!canEdit}
								value={modifier.values}
								valueLabel={t('agencies:detail.AgenciesDetailValidationRuleModifier.expected_value')}
								onChange={pairs => setModifier({
									type: 'compare',
									values: pairs.map(({ key, value }) => ({ key: key ?? '', value: value ?? '' })),
								})}
							/>
						)}
						{modifier.type === 'integer' && (
							<NumberInput
								allowDecimal={false}
								allowNegative={false}
								aria-label={integerLabel}
								max={Number.MAX_SAFE_INTEGER}
								min={0}
								onBlur={() => setIntegerDraft(undefined)}
								onChange={handleIntegerChange}
								readOnly={!canEdit}
								size="sm"
								value={integerDraft ?? modifier.value}
							/>
						)}
						{modifier.type === 'string' && (
							<TextInput
								aria-label={t('agencies:detail.AgenciesDetailValidationRuleModifier.expected_value')}
								onChange={event => setModifier({ type: 'string', value: event.currentTarget.value })}
								readOnly={!canEdit}
								size="sm"
								value={modifier.value}
							/>
						)}
					</div>
				)}
			</Section>
		</div>
	);
}
