'use client';

import { Section, Select } from '@tmlmobilidade/go-ui-components';
import { StandardFormController } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { usePostersExtractV1FormContext } from '../PostersExtractV1Form.context';

/* * */

export function PostersExtractV1PropertiesCanvasProfile() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { capabilities, form } = usePostersExtractV1FormContext();

	//
	// B. Transform data

	const availableCanvasProfiles = [
		{ label: t('plans:extract.PostersExtractV1PropertiesCanvasProfile.automatic'), value: 'auto' },
		{ label: t('plans:extract.PostersExtractV1PropertiesCanvasProfile.profiles.a'), value: '0Master.A' },
		{ label: t('plans:extract.PostersExtractV1PropertiesCanvasProfile.profiles.b'), value: '0Master.B' },
		{ label: t('plans:extract.PostersExtractV1PropertiesCanvasProfile.profiles.c'), value: '0Master.C' },
		{ label: t('plans:extract.PostersExtractV1PropertiesCanvasProfile.profiles.f'), value: '0Master.F' },
	];

	//
	// B. Render components

	return (
		<Section gap="md">
			<StandardFormController
				control={form.control}
				name="canvas_profile"
				render={({ field, fieldState }) => (
					<Select
						data={availableCanvasProfiles}
						disabled={!capabilities?.editEnabled}
						error={fieldState.error?.message}
						label={t('plans:extract.PostersExtractV1PropertiesCanvasProfile.label')}
						onChange={field.onChange}
						value={field.value}
						w="100%"
					/>
				)}
			/>
		</Section>
	);
}
