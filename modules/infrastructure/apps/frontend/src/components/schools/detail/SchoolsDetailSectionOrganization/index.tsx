'use client';

import { useSchoolsDetailFormContext } from '@/components/schools/detail/SchoolsDetailForm.context';
import { Collapsible, Grid, Section, StandardFormController, TextInput } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

/* * */

export function SchoolDetailSectionOrganization() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { form } = useSchoolsDetailFormContext();

	//
	// B. Render components

	return (
		<Collapsible
			description={t('schools:detail.SchoolDetailSectionOrganization.description')}
			title={t('schools:detail.SchoolDetailSectionOrganization.title')}
		>
			<Section padding="lg">
				<Grid columns="ab" gap="md">
					<StandardFormController
						control={form.control}
						name="email"
						render={({ field, fieldState }) => (
							<TextInput
								error={fieldState.error?.message}
								label={t('schools:detail.SchoolDetailSectionOrganization.fields.email.label')}
								placeholder={t('schools:detail.SchoolDetailSectionOrganization.fields.email.placeholder')}
								value={field.value ?? ''}
								w="100%"
								disabled
							/>
						)}
					/>

					<StandardFormController
						control={form.control}
						name="url"
						render={({ field, fieldState }) => (
							<TextInput
								error={fieldState.error?.message}
								label={t('schools:detail.SchoolDetailSectionOrganization.fields.url.label')}
								placeholder={t('schools:detail.SchoolDetailSectionOrganization.fields.url.placeholder')}
								value={field.value ?? ''}
								w="100%"
								disabled
							/>
						)}
					/>
				</Grid>
			</Section>
		</Collapsible>
	);
}
