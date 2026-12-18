'use client';

import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { Collapsible, Grid, Section, Switch } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

/* * */

const educationFields = ['pre_school', 'basic_1', 'basic_2', 'basic_3', 'high_school', 'professional', 'special', 'artistic', 'university', 'other'] as const;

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
					{educationFields.map(field => (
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
