'use client';

import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { Collapsible, Grid, Section, Select, TextInput } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

/* * */

const textFields = ['code', 'name', 'nature', 'grouping', 'email', 'url'] as const;

const periodOrganizationValues = ['semester', 'trimester'] as const;

/* * */

export function SchoolsDetailSectionGeneral() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const { data } = useSchoolsDetailData();

	//
	// B. Transform data

	const periodOrganizationOptions = useMemo(() => periodOrganizationValues.map(value => ({
		label: t(`schools:detail.SchoolsDetailSectionGeneral.fields.period_organization.options.${value}`),
		value,
	})), [t]);

	//
	// C. Render components

	return (
		<Collapsible
			description={t('schools:detail.SchoolsDetailSectionGeneral.description')}
			title={t('schools:detail.SchoolsDetailSectionGeneral.title')}
			defaultOpen
		>
			<Section>
				<Grid columns="ab" gap="md">
					{textFields.map(field => (
						<TextInput
							key={field}
							label={t(`schools:detail.SchoolsDetailSectionGeneral.fields.${field}.label`)}
							value={data?.[field] ?? ''}
							readOnly
						/>
					))}
					<Select
						data={periodOrganizationOptions}
						label={t('schools:detail.SchoolsDetailSectionGeneral.fields.period_organization.label')}
						value={data?.period_organization}
						readOnly
					/>
				</Grid>
			</Section>
		</Collapsible>
	);
}
