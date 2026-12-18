'use client';

import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { Collapsible, CoordinatesInput, Grid, Section, TextInput } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

/* * */

const textFields = ['address', 'locality', 'postal_code', 'parish_name', 'municipality_name', 'district_name', 'region_name'] as const;

/* * */

export function SchoolsDetailSectionLocation() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const { data } = useSchoolsDetailData();

	//
	// B. Render components

	return (
		<Collapsible
			description={t('schools:detail.SchoolsDetailSectionLocation.description')}
			title={t('schools:detail.SchoolsDetailSectionLocation.title')}
		>
			<Section>
				<Grid columns="ab" gap="md">
					<CoordinatesInput
						label={t('schools:detail.SchoolsDetailSectionLocation.fields.coordinates.label')}
						value={[data?.coordinates?.[0], data?.coordinates?.[1]]}
						disabled
					/>
					{textFields.map(field => (
						<TextInput
							key={field}
							label={t(`schools:detail.SchoolsDetailSectionLocation.fields.${field}.label`)}
							value={data?.[field] ?? ''}
							readOnly
						/>
					))}
				</Grid>
			</Section>
		</Collapsible>
	);
}
