'use client';

import { DateInput, Grid, Label, Section } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { usePlanPostersExtractFormContext } from '../PlanPostersExtract.context';

/* * */

export function PlanPostersExtractCalendars() {
	//

	//
	// A. Setup variables

	const { form } = usePlanPostersExtractFormContext().data;
	const { t } = useTranslation('default', { keyPrefix: 'posterExport.PlanPostersExtractCalendars' });

	//
	// B. Render components

	return (
		<Section gap="md">
			<Label size="sm">{t('description')}</Label>
			<Grid columns="abc" gap="sm">

				{/* Período Escolar */}

				<DateInput
					label="Escolar - Dia Útil"
					onChange={value => form.setFieldValue('calendar_dates.esc_du', value)}
					value={form.values.calendar_dates.esc_du}
					clearable
				/>
				<DateInput
					label="Escolar - Sábado"
					onChange={value => form.setFieldValue('calendar_dates.esc_sab', value)}
					value={form.values.calendar_dates.esc_sab}
					clearable
				/>
				<DateInput
					label="Escolar - Domingo"
					onChange={value => form.setFieldValue('calendar_dates.esc_dom', value)}
					value={form.values.calendar_dates.esc_dom}
					clearable
				/>

				{/* Período Férias */}

				<DateInput
					label="Férias - Dia Útil"
					onChange={value => form.setFieldValue('calendar_dates.fer_du', value)}
					value={form.values.calendar_dates.fer_du}
					clearable
				/>
				<DateInput
					label="Férias - Sábado"
					onChange={value => form.setFieldValue('calendar_dates.fer_sab', value)}
					value={form.values.calendar_dates.fer_sab}
					clearable
				/>
				<DateInput
					label="Férias - Domingo"
					onChange={value => form.setFieldValue('calendar_dates.fer_dom', value)}
					value={form.values.calendar_dates.fer_dom}
					clearable
				/>

				{/* Período Verão */}

				<DateInput
					label="Verão - Dia Útil"
					onChange={value => form.setFieldValue('calendar_dates.ver_du', value)}
					value={form.values.calendar_dates.ver_du}
					clearable
				/>
				<DateInput
					label="Verão - Sábado"
					onChange={value => form.setFieldValue('calendar_dates.ver_sab', value)}
					value={form.values.calendar_dates.ver_sab}
					clearable
				/>
				<DateInput
					label="Verão - Domingo"
					onChange={value => form.setFieldValue('calendar_dates.ver_dom', value)}
					value={form.values.calendar_dates.ver_dom}
					clearable
				/>
			</Grid>
		</Section>
	);
}
