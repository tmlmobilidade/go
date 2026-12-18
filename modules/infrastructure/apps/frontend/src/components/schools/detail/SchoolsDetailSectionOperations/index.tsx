'use client';

import { useSchoolsDetailFormContext } from '@/components/schools/detail/SchoolsDetailForm.context';
import { Collapsible, DateTimeInput, Grid, Section, StandardFormController, Switch, TextInput } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

/* * */

export function SchoolsDetailSectionOperations() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { form } = useSchoolsDetailFormContext();

	//
	// B. Render components

	return (
		<Collapsible
			description={t('schools:detail.SchoolsDetailSectionOperations.description')}
			title={t('schools:detail.SchoolsDetailSectionOperations.title')}
		>
			<Section padding="lg">
				<Grid columns="ab" gap="md">
					<StandardFormController
						control={form.control}
						name="is_active"
						render={({ field }) => (
							<Switch
								checked={field.value ?? false}
								label={t('schools:detail.SchoolsDetailSectionOperations.fields.is_active')}
								disabled
							/>
						)}
					/>

					<StandardFormController
						control={form.control}
						name="validation_date"
						render={({ field }) => (
							<DateTimeInput
								label={t('schools:detail.SchoolsDetailSectionOperations.fields.validation_date.label')}
								value={field.value}
								disabled
							/>
						)}
					/>

					<StandardFormController
						control={form.control}
						name="stops"
						render={({ field }) => (
							<TextInput
								label={t('schools:detail.SchoolsDetailSectionOperations.fields.stops.label')}
								value={(field.value ?? []).join(', ')}
								w="100%"
								readOnly
							/>
						)}
					/>
				</Grid>
			</Section>
		</Collapsible>
	);
}
