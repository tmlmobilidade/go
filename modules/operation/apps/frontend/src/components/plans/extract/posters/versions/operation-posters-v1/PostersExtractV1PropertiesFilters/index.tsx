'use client';

import { usePostersPlansListData } from '@/components/plans/shared/use-posters-plans-list-data';
import { MultiSelect, Section } from '@tmlmobilidade/go-ui-components';
import { SegmentedControl, StandardFormController, useStandardFormWatch } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { usePostersExtractV1FormContext } from '../PostersExtractV1Form.context';

/* * */

export function PostersExtractV1PropertiesFilters() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const { capabilities, form } = usePostersExtractV1FormContext();

	const { data: postersPlansData } = usePostersPlansListData();

	const planIdsValue = useStandardFormWatch({ control: form.control, name: 'plan_ids' });
	const filterModeValue = useStandardFormWatch({ control: form.control, name: 'filters.mode' });

	//
	// B. Transform data

	const lineOptions = useMemo(() => {
		const selectedPlansData = postersPlansData?.filter(plan => planIdsValue?.includes(plan._id)) ?? [];
		return selectedPlansData
			.flatMap(plan => plan.summary?.routes ?? [])
			.map(route => ({ label: route.route_id, value: route.route_id }));
	}, [postersPlansData, planIdsValue]);

	const stopOptions = useMemo(() => {
		const selectedPlansData = postersPlansData?.filter(plan => planIdsValue?.includes(plan._id)) ?? [];
		return selectedPlansData
			.flatMap(plan => plan.summary?.stops ?? [])
			.map(stop => ({ label: stop.stop_id, value: stop.stop_id }));
	}, [postersPlansData, planIdsValue]);

	//
	// B. Render components

	return (
		<Section gap="md">

			<StandardFormController
				control={form.control}
				name="filters.mode"
				render={({ field }) => (
					<SegmentedControl
						disabled={!capabilities?.editEnabled}
						label={t('plans:extract.PostersExtractV1PropertiesFilters.content_label')}
						onChange={field.onChange}
						value={field.value}
						w="100%"
						data={[
							{ disabled: false, label: t('plans:extract.PostersExtractV1PropertiesFilters.content_all'), value: 'all' },
							{ disabled: false, label: t('plans:extract.PostersExtractV1PropertiesFilters.content_lines'), value: 'lines' },
							{ disabled: false, label: t('plans:extract.PostersExtractV1PropertiesFilters.content_stops'), value: 'stops' },
						]}
						fullWidth
					/>
				)}
			/>

			{filterModeValue === 'lines' && (
				<StandardFormController
					control={form.control}
					name="filters.line_ids"
					render={({ field, fieldState }) => (
						<MultiSelect
							data={lineOptions}
							disabled={!capabilities?.editEnabled}
							error={fieldState.error?.message}
							label={t('plans:extract.PostersExtractV1PropertiesFilters.line_filter_label')}
							onChange={field.onChange}
							value={field.value}
							w="100%"
						/>
					)}
				/>
			)}

			{filterModeValue === 'stops' && (
				<StandardFormController
					control={form.control}
					name="filters.stop_ids"
					render={({ field, fieldState }) => (
						<MultiSelect
							data={stopOptions}
							disabled={!capabilities?.editEnabled}
							error={fieldState.error?.message}
							label={t('plans:extract.PostersExtractV1PropertiesFilters.stop_filter_label')}
							onChange={field.onChange}
							value={field.value}
							w="100%"
						/>
					)}
				/>
			)}

		</Section>
	);
}
