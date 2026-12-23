'use client';

import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { Collapsible, DateInput, Grid, Section } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { SchoolsDetailStops } from '../stops/SchoolsDetailStops';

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
			<Section gap="md">
				<Grid columns="ab" gap="md">
					<DateInput
						label={t('schools:detail.SchoolsDetailSectionOperations.fields.validation_date.label')}
						value={data?.validation_date}
						readOnly
					/>
				</Grid>
				<SchoolsDetailStops />
			</Section>
		</Collapsible>
	);
}
