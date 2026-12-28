'use client';

import { useSchoolsDetailFormContext } from '@/components/schools/detail/SchoolsDetailForm.context';
import { useSchoolsDetailData } from '@/components/schools/detail/use-schools-detail-data';
import { type SchoolCycle, type SchoolCycleItem, SchoolCycleValues } from '@tmlmobilidade/go-types-infrastructure';
import { Collapsible, Grid, Section, Select, Surface, Switch, TimeInput, useStandardFormWatch } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

/* * */

const periodOrganizationValues = ['semester', 'trimester'] as const;

const timeFields = ['morning_entry', 'morning_exit', 'afternoon_entry', 'afternoon_exit'] as const;

/* * */

export function SchoolsDetailSectionEducation() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const { data } = useSchoolsDetailData();
	const { capabilities, form } = useSchoolsDetailFormContext();

	const cyclesValue = useStandardFormWatch({ control: form.control, defaultValue: [], name: 'cycles' });

	//
	// B. Transform data

	const periodOrganizationOptions = useMemo(() => periodOrganizationValues.map(value => ({
		label: t(`schools:detail.SchoolsDetailSectionEducation.fields.period_organization.options.${value}`),
		value,
	})), [t]);

	//
	// C. Handle actions

	const handleChangeCycles = (value: SchoolCycleItem[]) => {
		form.setValue('cycles', value, { shouldDirty: true, shouldValidate: true });
	};

	const handleToggleCycle = (cycle: SchoolCycle, enabled: boolean) => {
		if (!enabled) return handleChangeCycles(cyclesValue.filter(item => item.cycle !== cycle));
		handleChangeCycles([...cyclesValue, { afternoon_entry: null, afternoon_exit: null, cycle, morning_entry: null, morning_exit: null }]);
	};

	const handleChangeTime = (cycle: SchoolCycle, field: typeof timeFields[number], value: string) => {
		handleChangeCycles(cyclesValue.map(item => item.cycle === cycle ? { ...item, [field]: value || null } : item));
	};

	//
	// D. Render components

	return (
		<Collapsible
			description={t('schools:detail.SchoolsDetailSectionEducation.description')}
			title={t('schools:detail.SchoolsDetailSectionEducation.title')}
		>
			<Section gap="md">
				<Grid columns="ab" gap="md">
					<Select
						data={periodOrganizationOptions}
						label={t('schools:detail.SchoolsDetailSectionEducation.fields.period_organization.label')}
						value={data?.period_organization}
						readOnly
					/>
				</Grid>
				{SchoolCycleValues.map((cycle) => {
					const cycleItem = cyclesValue.find(item => item.cycle === cycle);
					return (
						<Surface key={cycle}>
							<Section gap="md">
								<Switch
									checked={!!cycleItem}
									label={t(`schools:detail.SchoolsDetailSectionEducation.fields.${cycle}.label`)}
									onChange={event => handleToggleCycle(cycle, event.currentTarget.checked)}
									readOnly={!capabilities.editEnabled}
								/>
								{cycleItem && (
									<Grid columns="abcd" gap="md">
										{timeFields.map(field => (
											<TimeInput
												key={field}
												label={t(`schools:detail.SchoolsDetailSectionEducation.times.${field}`)}
												onChange={value => handleChangeTime(cycle, field, value)}
												readOnly={!capabilities.editEnabled}
												value={cycleItem[field] ?? ''}
											/>
										))}
									</Grid>
								)}
							</Section>
						</Surface>
					);
				})}
			</Section>
		</Collapsible>
	);
}
