'use client';

import { useSchoolsDetailFormContext } from '@/components/schools/detail/SchoolsDetailForm.context';
import { Collapsible, Grid, Section, StandardFormController, TextInput } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

/* * */

export function SchoolDetailSectionAddress() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { form } = useSchoolsDetailFormContext();

	//
	// B. Render components

	return (
		<Collapsible
			description={t('schools:detail.SchoolDetailSectionAddress.description')}
			title={t('schools:detail.SchoolDetailSectionAddress.title')}
		>
			<Section gap="sm">
				<Grid columns="ab" gap="md">
					{(['address', 'locality', 'parish_name', 'postal_code'] as const).map(name => (
						<StandardFormController
							key={name}
							control={form.control}
							name={name}
							render={({ field, fieldState }) => (
								<TextInput
									error={fieldState.error?.message}
									label={t(`schools:detail.SchoolDetailSectionAddress.fields.${name}.label`)}
									placeholder={t(`schools:detail.SchoolDetailSectionAddress.fields.${name}.placeholder`)}
									value={field.value ?? ''}
									w="100%"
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
