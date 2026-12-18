'use client';

import { useSchoolsDetailFormContext } from '@/components/schools/detail/SchoolsDetailForm.context';
import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { Collapsible, CoordinatesInput, Grid, Section, Select, StandardFormController, TextInput } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

/* * */

const periodOrganizationOptions = ['semester', 'trimester'] as const;

/* * */

export function SchoolsDetailSectionGeneral() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { form } = useSchoolsDetailFormContext();

	const { data: schoolData } = useSchoolsDetailData();

	//
	// B. Render components

	return (
		<Collapsible
			description={t('schools:detail.SchoolsDetailSectionGeneral.description')}
			title={t('schools:detail.SchoolsDetailSectionGeneral.title')}
		>
			<Section padding="lg">
				<Grid columns="ab" gap="md">
					<StandardFormController
						control={form.control}
						name="code"
						render={({ field }) => (
							<TextInput
								label={t('schools:detail.SchoolsDetailSectionGeneral.code.label')}
								placeholder={t('schools:detail.SchoolsDetailSectionGeneral.code.placeholder')}
								value={String(field.value)}
								w="100%"
								disabled
							/>
						)}
					/>

					<StandardFormController
						control={form.control}
						name="name"
						render={({ field }) => (
							<TextInput
								label={t('schools:detail.SchoolsDetailSectionGeneral.name.label')}
								placeholder={t('schools:detail.SchoolsDetailSectionGeneral.name.placeholder')}
								value={String(field.value)}
								w="100%"
								disabled
							/>
						)}
					/>

					<CoordinatesInput
						label={t('schools:detail.SchoolsDetailSectionGeneral.coordinates.label')}
						value={[schoolData?.coordinates?.[0], schoolData?.coordinates?.[1]]}
						disabled
					/>

					<StandardFormController
						control={form.control}
						name="nature"
						render={({ field }) => (
							<TextInput
								label={t('schools:detail.SchoolsDetailSectionGeneral.nature.label')}
								placeholder={t('schools:detail.SchoolsDetailSectionGeneral.nature.placeholder')}
								value={String(field.value)}
								w="100%"
								disabled
							/>
						)}
					/>

					<StandardFormController
						control={form.control}
						name="grouping"
						render={({ field }) => (
							<TextInput
								label={t('schools:detail.SchoolsDetailSectionGeneral.grouping.label')}
								placeholder={t('schools:detail.SchoolsDetailSectionGeneral.grouping.placeholder')}
								value={String(field.value)}
								w="100%"
								disabled
							/>
						)}
					/>

					<StandardFormController
						control={form.control}
						name="period_organization"
						render={({ field, fieldState }) => (
							<Select
								clearable={false}
								error={fieldState.error?.message}
								label={t('schools:detail.SchoolsDetailSectionGeneral.period_organization.label')}
								placeholder={t('schools:detail.SchoolsDetailSectionGeneral.period_organization.placeholder')}
								value={field.value}
								w="100%"
								data={periodOrganizationOptions.map(value => ({
									label: t(`schools:detail.SchoolsDetailSectionGeneral.period_organization.options.${value}`),
									value,
								}))}
								disabled
							/>
						)}
					/>
				</Grid>
			</Section>
		</Collapsible>
	);
}
