'use client';

import { Section } from '@tmlmobilidade/go-ui-components';
import { DateInput, StandardFormController } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { usePostersExtractV1FormContext } from '../PostersExtractV1Form.context';

/* * */

export function PostersExtractV1PropertiesStartDate() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { capabilities, form } = usePostersExtractV1FormContext();

	//
	// B. Render components

	return (
		<Section gap="md">
			<StandardFormController
				control={form.control}
				name="start_date"
				render={({ field, fieldState }) => (
					<DateInput
						disabled={!capabilities.editEnabled}
						error={fieldState.error?.message}
						label={t('plans:extract.PostersExtractV1PropertiesStartDate.label')}
						onChange={field.onChange}
						value={field.value}
						w="100%"
					/>
				)}
			/>
		</Section>
	);
}
