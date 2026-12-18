'use client';

import { useSchoolsDetailFormContext } from '@/components/schools/detail/SchoolsDetailForm.context';
import { Collapsible, Grid, Section, StandardFormController, Switch } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

/* * */

const educationFields = [
	'pre_school',
	'basic_1',
	'basic_2',
	'basic_3',
	'high_school',
	'professional',
	'special',
	'artistic',
	'university',
	'other',
] as const;

/* * */

export function SchoolsDetailSectionEducation() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { form } = useSchoolsDetailFormContext();

	//
	// B. Render components

	return (
		<Collapsible
			description={t('schools:detail.SchoolsDetailSectionEducation.description')}
			title={t('schools:detail.SchoolsDetailSectionEducation.title')}
		>
			<Section padding="lg">
				<Grid columns="abc" gap="md">
					{educationFields.map(name => (
						<StandardFormController
							key={name}
							control={form.control}
							name={name}
							render={({ field, fieldState }) => (
								<Switch
									checked={field.value ?? false}
									error={fieldState.error?.message}
									label={t(`schools:detail.SchoolsDetailSectionEducation.fields.${name}`)}
									disabled
								/>
							)}
						/>
					))}
				</Grid>
			</Section>
		</Collapsible>
	);
}
