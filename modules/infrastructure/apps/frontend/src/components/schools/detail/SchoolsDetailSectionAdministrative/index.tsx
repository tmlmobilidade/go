'use client';

import { useSchoolsDetailFormContext } from '@/components/schools/detail/SchoolsDetailForm.context';
import { Collapsible, Grid, Section, StandardFormController, TextInput } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

/* * */

const administrativeFields = ['municipality_name', 'district_name', 'region_name'] as const;

/* * */

export function SchoolsDetailSectionAdministrative() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { form } = useSchoolsDetailFormContext();

	//
	// B. Render components

	return (
		<Collapsible
			description={t('schools:detail.SchoolsDetailSectionAdministrative.description')}
			title={t('schools:detail.SchoolsDetailSectionAdministrative.title')}
		>
			<Section gap="sm">
				<Grid columns="ab" gap="md">
					{administrativeFields.map(fieldName => (
						<StandardFormController
							key={fieldName}
							control={form.control}
							name={fieldName}
							render={({ field }) => (
								<TextInput
									label={t(`schools:detail.SchoolsDetailSectionAdministrative.fields.${fieldName}.label`)}
									value={field.value ?? ''}
									w="100%"
									readOnly
								/>
							)}
						/>
					))}
				</Grid>
			</Section>
		</Collapsible>
	);
}
