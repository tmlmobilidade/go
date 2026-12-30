'use client';

import { usePostersPlansListData } from '@/components/plans/shared/use-posters-plans-list-data';
import { Alert, PlanMultiSelect, Section } from '@tmlmobilidade/go-ui-components';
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

	return (
		<Section gap="md">

			<Alert
				message={t('plans:extract.PostersExtractV1PropertiesTemplateDates.description')}
				status="info"
				title={t('plans:extract.PostersExtractV1PropertiesTemplateDates.title')}
			/>

			<StandardFormController
				control={form.control}
				name="plan_ids"
				render={({ field, fieldState }) => (
					<PlanMultiSelect
						data={postersPlansOptions}
						disabled={!capabilities?.editEnabled}
						error={fieldState.error?.message}
						label={t('plans:extract.PostersExtractV1PropertiesPlanIds.label')}
						onChange={field.onChange}
						value={field.value ?? []}
						w="100%"
						withAsterisk
					/>
				)}
			/>
		</Section>
	);
}
