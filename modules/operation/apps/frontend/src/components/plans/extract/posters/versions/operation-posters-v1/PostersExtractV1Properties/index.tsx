'use client';

import { usePostersPlansListData } from '@/components/plans/shared/use-posters-plans-list-data';
import { DateInput, Divider, Grid, Label, MultiSelect, Section, SegmentedControl, StandardFormController } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { usePostersExtractV1FormContext } from '../PostersExtractV1Form.context';

/* * */

export function PostersExtractV1Properties() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { capabilities, form } = usePostersExtractV1FormContext();

	const { options: postersPlansOptions } = usePostersPlansListData();

	//
	// B. Render components

	return (
		<>

			<Section gap="md">
				<StandardFormController
					control={form.control}
					name="plan_ids"
					render={({ field, fieldState }) => (
						<MultiSelect
							data={postersPlansOptions}
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label={t('default:rides.extract.PostersExtractV1Properties.fields.agency_ids.label')}
							onChange={field.onChange}
							placeholder={t('default:rides.extract.PostersExtractV1Properties.fields.agency_ids.placeholder')}
							value={field.value ?? []}
							w="100%"
							withAsterisk
						/>
					)}
				/>
			</Section>

			<Divider />

			<Section gap="md">
				<StandardFormController
					control={form.control}
					name="start_date"
					render={({ field, fieldState }) => (
						<DateInput
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label={t('default:rides.extract.PostersExtractV1Properties.fields.start_time_scheduled_start.label')}
							onChange={field.onChange}
							value={field.value}
							w="100%"
						/>
					)}
				/>
			</Section>

			<Divider />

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

			<Divider />

			<Section gap="md">

				<StandardFormController
					control={form.control}
					name="filters.mode"
					render={({ field, fieldState }) => (
						<SegmentedControl
					fullWidth={true}
					label={t('default:posterExport.PlanPostersExtractBody.contentModeLabel')}
					onChange={value => context.actions.setContent(value as typeof context.data.contentMode)}
					value={context.data.contentMode}
					data={[
						{ label: t('default:posterExport.PlanPostersExtractBody.contentModeAll'), value: 'all' },
						{ label: t('default:posterExport.PlanPostersExtractBody.contentModeLines'), value: 'lines' },
						{ label: t('default:posterExport.PlanPostersExtractBody.contentModeStops'), value: 'stops' },
					]}
				/>
						<DateInput
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label={t('default:rides.extract.PostersExtractV1Properties.fields.start_time_scheduled_start.label')}
							onChange={field.onChange}
							value={field.value}
							w="100%"
						/>
					)}
				/>

				<SegmentedControl
					fullWidth={true}
					label={t('default:posterExport.PlanPostersExtractBody.contentModeLabel')}
					onChange={value => context.actions.setContent(value as typeof context.data.contentMode)}
					value={context.data.contentMode}
					data={[
						{ label: t('default:posterExport.PlanPostersExtractBody.contentModeAll'), value: 'all' },
						{ label: t('default:posterExport.PlanPostersExtractBody.contentModeLines'), value: 'lines' },
						{ label: t('default:posterExport.PlanPostersExtractBody.contentModeStops'), value: 'stops' },
					]}
				/>

				{context.data.contentMode !== 'all' && (
					<SegmentedControl
						fullWidth={true}
						label={t('default:posterExport.PlanPostersExtractBody.filterModeLabel')}
						onChange={value => context.actions.setFilterMode(value as typeof context.data.filterMode)}
						value={context.data.filterMode}
						data={[
							{ label: t('default:posterExport.PlanPostersExtractBody.filterModeInclude'), value: 'include' },
							{ label: t('default:posterExport.PlanPostersExtractBody.filterModeExclude'), value: 'exclude' },
						]}
					/>
				)}

				{context.data.contentMode === 'lines' && (
					<MultiSelect
						data={lineOptions}
						label={t('default:posterExport.PlanPostersExtractBody.lineFilterLabel')}
						onChange={context.actions.setLineIds}
						value={context.data.lineIds}
						w="100%"
						filter={({ limit, search }) => {
							const query = search.trim().toLowerCase();
							return lineOptions.filter(line => line.label.toLowerCase().includes(query) || line.routeIds.some(id => id.includes(query))).slice(0, limit);
						}}
					/>
				)}

				{context.data.contentMode === 'stops' && (
					<MultiSelect
						data={stopOptions}
						label={t('default:posterExport.PlanPostersExtractBody.stop_filter_label')}
						nothingFoundMessage={t('default:posterExport.PlanPostersExtractBody.stops_empty')}
						onChange={context.actions.setStopIds}
						placeholder={t('default:posterExport.PlanPostersExtractBody.stops_placeholder')}
						value={context.data.stopIds}
						w="100%"
					/>
				)}

				{context.data.contentMode !== 'all' && (
					<Select
						data={availableCanvasProfiles}
						description={t('default:posterExport.PlanPostersExtractBody.canvasProfileDescription')}
						label={t('default:posterExport.PlanPostersExtractBody.canvasProfileLabel')}
						onChange={value => context.actions.setCanvasProfile(value as typeof context.data.canvasProfile)}
						value={context.data.canvasProfile}
						w="100%"
					/>
				)}

			</Section>

			<Section gap="md">

				{/* <Grid columns="ab" gap="md">

				<StandardFormController
					control={form.control}
					name="start_time_scheduled_start"
					render={({ field, fieldState }) => (
						<DateTimeInput
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label={t('default:rides.extract.PostersExtractV1Properties.fields.start_time_scheduled_start.label')}
							onChange={field.onChange}
							value={field.value}
						/>
					)}
				/>

				<StandardFormController
					control={form.control}
					name="start_time_scheduled_end"
					render={({ field, fieldState }) => (
						<DateTimeInput
							disabled={!capabilities.editEnabled}
							error={fieldState.error?.message}
							label={t('default:rides.extract.PostersExtractV1Properties.fields.start_time_scheduled_end.label')}
							onChange={field.onChange}
							value={field.value}
						/>
					)}
				/>

			</Grid> */}

			</Section>

		</>
	);
}
