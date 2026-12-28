'use client';

import { Dates } from '@tmlmobilidade/go-utils-dates';
import { DateInput, Divider, MultiSelect, Section, SegmentedControl, Select } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { usePlanPostersExtractFormContext } from '../PlanPostersExtract.context';
import { PlanPostersExtractCalendars } from '../PlanPostersExtractCalendars';

/* * */

export function PlanPostersExtractBody() {
	//

	//
	// A. Setup variables

	const context = usePlanPostersExtractFormContext();
	const { t } = useTranslation();

	//
	// B. Transform data

	const availableCanvasProfiles = [
		{ label: t('default:posterExport.PlanPostersExtractBody.canvasProfileAutomatic'), value: 'auto' },
		{ label: t('default:posterExport.PlanPostersExtractBody.canvas_profiles.a'), value: '0Master.A' },
		{ label: t('default:posterExport.PlanPostersExtractBody.canvas_profiles.b'), value: '0Master.B' },
		{ label: t('default:posterExport.PlanPostersExtractBody.canvas_profiles.c'), value: '0Master.C' },
		{ label: t('default:posterExport.PlanPostersExtractBody.canvas_profiles.f'), value: '0Master.F' },
	];

	//

	const plansOptions = useMemo(() => context.data.agencyIds.map(agencyId => ({
		agencyId,
		agencyLabel: context.data.agencyOptions.find(option => option.value === agencyId)?.label ?? agencyId,
		options: context.data.plans.filter(plan => plan.agency_id === agencyId).map((plan) => {
			const startDate = Dates.fromOperationalDateInt(plan.active_from, 'Europe/Lisbon').toFormat('dd-MM-yyyy');
			const endDate = Dates.fromOperationalDateInt(plan.active_until, 'Europe/Lisbon').toFormat('dd-MM-yyyy');

			return {
				disabled: !plan.attachments.operation_gtfs_normalized,
				label: `#${plan._id} · ${startDate} - ${endDate}`,
				value: plan._id,
			};
		}),
		value: context.data.plans.find(plan => plan.agency_id === agencyId && context.data.planIds.includes(plan._id))?._id ?? null,
	})), [context.data.agencyIds, context.data.agencyOptions, context.data.planIds, context.data.plans]);

	//

	const lineOptions = useMemo(() => {
		const lines = new Map<string, { label: string, routeIds: string[], value: string }>();

		// Keep every route ID searchable under its public line code.
		for (const plan of context.data.selectedPlans) {
			for (const route of plan.summary?.routes ?? []) {
				const line = lines.get(route.route_short_name) ?? {
					label: `${route.route_short_name} - ${route.route_long_name}`,
					routeIds: [],
					value: route.route_short_name,
				};
				line.routeIds.push(route.route_id.toLowerCase());
				lines.set(route.route_short_name, line);
			}
		}

		return Array.from(lines.values());
	}, [context.data.selectedPlans]);

	//

	const stopOptions = useMemo(() => {
		if (context.data.contentMode !== 'stops') return [];
		const stops = new Map<string, { label: string, value: string }>();

		for (const plan of context.data.selectedPlans) {
			for (const stop of plan.summary?.stops ?? []) {
				if (stops.has(stop.stop_id)) continue;
				stops.set(stop.stop_id, {
					label: `${stop.stop_id} - ${stop.stop_name}`,
					value: stop.stop_id,
				});
			}
		}

		return Array.from(stops.values());
	}, [context.data.contentMode, context.data.selectedPlans]);

	//
	// C. Render components

	return (
		<>
			<Divider />

			<Section gap="md">
				<MultiSelect
					data={context.data.agencyOptions}
					description={t('default:posterExport.agenciesDescription')}
					disabled={context.flags.is_loading}
					label={t('default:posterExport.agenciesLabel')}
					onChange={context.actions.setAgencyIds}
					value={context.data.agencyIds}
					w="100%"
				/>
			</Section>
			<Divider />

			{plansOptions.length > 0 && (
				<>
					<Section gap="md">
						{plansOptions.map(({ agencyId, agencyLabel, options, value }) => (
							<Select
								key={agencyId}
								data={options}
								description={t('default:posterExport.planDescription')}
								label={`${t('default:posterExport.planLabel')} · ${agencyLabel}`}
								onChange={value => context.actions.setPlanId(agencyId, value)}
								value={value}
								w="100%"
							/>
						))}
					</Section>
					<Divider />
				</>
			)}

			{context.data.planIds.length > 0 && (
				<>
					<Section gap="md">
						<DateInput
							description={t('default:posterExport.PlanPostersExtractBody.startDateDescription')}
							label={t('default:posterExport.PlanPostersExtractBody.startDateLabel')}
							onChange={context.actions.setStartDate}
							value={context.data.startDate}
							w="100%"
							clearable
						/>
					</Section>
					<Divider />
				</>
			)}

			{context.data.startDate && (
				<>
					<PlanPostersExtractCalendars />
					<Divider />
				</>
			)}

			{context.data.startDate && context.data.planIds.length > 0 && (
				<Section gap="md">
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
			)}
		</>
	);

	//
}
