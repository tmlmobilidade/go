'use client';

import { DateInput, Grid, Label, Section, StandardFormController } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { usePostersExtractV1FormContext } from '../PostersExtractV1Form.context';

/* * */

export function PostersExtractV1PropertiesTemplateDates() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { capabilities, form } = usePostersExtractV1FormContext();

	//
	// B. Render components

	return (
		<Section gap="md">
			<Label caps>Datas Exemplo</Label>
			<Label size="sm">{t('default:posterExport.PlanPostersExtractCalendars.description')}</Label>
			<Grid columns="abc" gap="sm">

				{/* Período Escolar */}

				<StandardFormController
					control={form.control}
					name="template_dates.esc_du"
					render={({ field, fieldState }) => (
						<DateInput
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label="Escolar - Dia Útil"
							onChange={field.onChange}
							value={field.value}
							w="100%"
						/>
					)}
				/>

				<StandardFormController
					control={form.control}
					name="template_dates.esc_sab"
					render={({ field, fieldState }) => (
						<DateInput
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label="Escolar - Sábado"
							onChange={field.onChange}
							value={field.value}
							w="100%"
						/>
					)}
				/>

				<StandardFormController
					control={form.control}
					name="template_dates.esc_dom"
					render={({ field, fieldState }) => (
						<DateInput
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label="Escolar - Domingo"
							onChange={field.onChange}
							value={field.value}
							w="100%"
						/>
					)}
				/>

				{/* Período Férias */}

				<StandardFormController
					control={form.control}
					name="template_dates.fer_du"
					render={({ field, fieldState }) => (
						<DateInput
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label="Férias - Dia Útil"
							onChange={field.onChange}
							value={field.value}
							w="100%"
						/>
					)}
				/>

				<StandardFormController
					control={form.control}
					name="template_dates.fer_sab"
					render={({ field, fieldState }) => (
						<DateInput
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label="Férias - Sábado"
							onChange={field.onChange}
							value={field.value}
							w="100%"
						/>
					)}
				/>

				<StandardFormController
					control={form.control}
					name="template_dates.fer_dom"
					render={({ field, fieldState }) => (
						<DateInput
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label="Férias - Domingo"
							onChange={field.onChange}
							value={field.value}
							w="100%"
						/>
					)}
				/>

				{/* Período Verão */}

				<StandardFormController
					control={form.control}
					name="template_dates.ver_du"
					render={({ field, fieldState }) => (
						<DateInput
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label="Verão - Dia Útil"
							onChange={field.onChange}
							value={field.value}
							w="100%"
						/>
					)}
				/>

				<StandardFormController
					control={form.control}
					name="template_dates.ver_sab"
					render={({ field, fieldState }) => (
						<DateInput
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label="Verão - Sábado"
							onChange={field.onChange}
							value={field.value}
							w="100%"
						/>
					)}
				/>

				<StandardFormController
					control={form.control}
					name="template_dates.ver_dom"
					render={({ field, fieldState }) => (
						<DateInput
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label="Verão - Domingo"
							onChange={field.onChange}
							value={field.value}
							w="100%"
						/>
					)}
				/>

			</Grid>
		</Section>
	);
}
