'use client';

import { usePostersPlansListData } from '@/components/plans/shared/use-posters-plans-list-data';
import { IconCheck } from '@tabler/icons-react';
import { IdTag, Label, MultiSelect, Section, type SelectProps } from '@tmlmobilidade/go-ui-components';
import { StandardFormController } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { usePostersExtractV1FormContext } from '../PostersExtractV1Form.context';

/* * */

export function PostersExtractV1PropertiesPlanIds() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { capabilities, form } = usePostersExtractV1FormContext();

	const { options: postersPlansOptions } = usePostersPlansListData();

	//
	// B. Render components

	const renderSelectOption: SelectProps['renderOption'] = ({ checked, option }) => (
		<Section alignItems="center" flexDirection="row" gap="sm" padding="sm">
			<IdTag id={option.value} />
			<Label size="md" singleLine>{option.label}</Label>
			<pre>{JSON.stringify(option, null, 2)}</pre>
			{checked && <IconCheck />}
		</Section>
	);

	return (
		<Section gap="md">
			<StandardFormController
				control={form.control}
				name="plan_ids"
				render={({ field, fieldState }) => (
					<MultiSelect
						data={postersPlansOptions}
						disabled={!capabilities.editEnabled}
						error={fieldState.error?.message}
						label={t('plans:extract.PostersExtractV1PropertiesPlanIds.label')}
						onChange={field.onChange}
						placeholder={t('plans:extract.PostersExtractV1PropertiesPlanIds.placeholder')}
						renderOption={renderSelectOption}
						value={field.value ?? []}
						w="100%"
						withAsterisk
					/>
				)}
			/>
		</Section>
	);
}
