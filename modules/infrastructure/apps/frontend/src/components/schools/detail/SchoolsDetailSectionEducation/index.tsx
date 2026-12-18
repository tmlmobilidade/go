'use client';

import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { SchoolCycleValues } from '@tmlmobilidade/go-types-infrastructure';
import { Collapsible, Grid, Section, Switch } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

/* * */

export function SchoolsDetailSectionEducation() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const { data } = useSchoolsDetailData();

	//
	// B. Render components

	return (
		<Collapsible
			description={t('schools:detail.SchoolsDetailSectionEducation.description')}
			title={t('schools:detail.SchoolsDetailSectionEducation.title')}
		>
			<Section>
				<Grid columns="abc" gap="md">
					{SchoolCycleValues.map(field => (
						<Switch
							key={field}
							checked={data?.[field] ?? false}
							label={t(`schools:detail.SchoolsDetailSectionEducation.fields.${field}.label`)}
							readOnly
						/>
					))}
				</Grid>
			</Section>
		</Collapsible>
	);
}
