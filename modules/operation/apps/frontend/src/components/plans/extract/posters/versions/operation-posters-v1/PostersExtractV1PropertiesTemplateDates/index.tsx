'use client';

import { Alert, Label, Section } from '@tmlmobilidade/go-ui-components';
import { DateInput, Grid, StandardFormController } from '@tmlmobilidade/ui';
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

			<Alert message="iudhfsiu" status="warning" title="sdiuhdsui" />

			<Label size="sm">{t('plans:extract.PostersExtractV1PropertiesTemplateDates.description')}</Label>

			<Grid columns="abc" gap="sm">

				{/* Período Escolar */}

				<StandardFormController
					control={form.control}
					name="template_dates.esc_du"
					render={({ field, fieldState }) => (
						<DateInput
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label={t('plans:extract.PostersExtractV1PropertiesTemplateDates.esc_du')}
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
							label={t('plans:extract.PostersExtractV1PropertiesTemplateDates.esc_sab')}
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
							label={t('plans:extract.PostersExtractV1PropertiesTemplateDates.esc_dom')}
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
							label={t('plans:extract.PostersExtractV1PropertiesTemplateDates.fer_du')}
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
							label={t('plans:extract.PostersExtractV1PropertiesTemplateDates.fer_sab')}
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
							label={t('plans:extract.PostersExtractV1PropertiesTemplateDates.fer_dom')}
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
							label={t('plans:extract.PostersExtractV1PropertiesTemplateDates.ver_du')}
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
							label={t('plans:extract.PostersExtractV1PropertiesTemplateDates.ver_sab')}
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
							label={t('plans:extract.PostersExtractV1PropertiesTemplateDates.ver_dom')}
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
