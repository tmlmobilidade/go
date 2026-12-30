'use client';

import { Alert, DatePickerInputMulti, Label, Section } from '@tmlmobilidade/go-ui-components';
import { Grid, StandardFormController } from '@tmlmobilidade/ui';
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

			<Label caps>{t('plans:extract.PostersExtractV1PropertiesTemplateDates.title')}</Label>

			<Alert
				message={t('plans:extract.PostersExtractV1PropertiesTemplateDates.description')}
				status="warning"
				title={t('plans:extract.PostersExtractV1PropertiesTemplateDates.title')}
			/>

			<Grid columns="abc" gap="sm">

				{/* Período Escolar */}

				<StandardFormController
					control={form.control}
					name="template_dates.esc_du"
					render={({ field, fieldState }) => (
						<DatePickerInputMulti
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label={t('plans:extract.PostersExtractV1PropertiesTemplateDates.inputs.esc_du')}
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
						<DatePickerInputMulti
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label={t('plans:extract.PostersExtractV1PropertiesTemplateDates.inputs.esc_sab')}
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
						<DatePickerInputMulti
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label={t('plans:extract.PostersExtractV1PropertiesTemplateDates.inputs.esc_dom')}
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
						<DatePickerInputMulti
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label={t('plans:extract.PostersExtractV1PropertiesTemplateDates.inputs.fer_du')}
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
						<DatePickerInputMulti
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label={t('plans:extract.PostersExtractV1PropertiesTemplateDates.inputs.fer_sab')}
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
						<DatePickerInputMulti
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label={t('plans:extract.PostersExtractV1PropertiesTemplateDates.inputs.fer_dom')}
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
						<DatePickerInputMulti
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label={t('plans:extract.PostersExtractV1PropertiesTemplateDates.inputs.ver_du')}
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
						<DatePickerInputMulti
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label={t('plans:extract.PostersExtractV1PropertiesTemplateDates.inputs.ver_sab')}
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
						<DatePickerInputMulti
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label={t('plans:extract.PostersExtractV1PropertiesTemplateDates.inputs.ver_dom')}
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
