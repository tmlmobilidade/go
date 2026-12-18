'use client';

import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { Collapsible, DateTimeInput, Grid, Section, Switch, TextInput } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

/* * */

export function SchoolsDetailSectionOperations() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const { data } = useSchoolsDetailData();

	//
	// B. Render components

	return (
		<Collapsible
			description={t('schools:detail.SchoolsDetailSectionOperations.description')}
			title={t('schools:detail.SchoolsDetailSectionOperations.title')}
		>
			<Section>
				<Grid columns="ab" gap="md">
					<Switch
						checked={data?.is_active ?? false}
						label={t('schools:detail.SchoolsDetailSectionOperations.fields.is_active.label')}
						readOnly
					/>
					<DateTimeInput
						label={t('schools:detail.SchoolsDetailSectionOperations.fields.validation_date.label')}
						value={data?.validation_date}
						readOnly
					/>
					<TextInput
						label={t('schools:detail.SchoolsDetailSectionOperations.fields.stops.label')}
						value={data?.stops?.join(', ') ?? ''}
						readOnly
					/>
				</Grid>
			</Section>
		</Collapsible>
	);
}
