'use client';

import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';
import { Collapsible, DateInput, Grid, Section, TextInput } from '@tmlmobilidade/ui';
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
					<DateInput
						label={t('schools:detail.SchoolsDetailSectionOperations.fields.validation_date.label')}
						value={data?.validation_date != null ? Number(data.validation_date) as OperationalDateInt : null}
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
