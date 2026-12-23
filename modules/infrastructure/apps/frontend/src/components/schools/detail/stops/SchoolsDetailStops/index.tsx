'use client';

import { useSchoolsDetailFormContext } from '@/components/schools/detail/SchoolsDetailForm.context';
import { useSchoolsDetailStopsData } from '@/components/schools/detail/use-schools-detail-stops-data';
import { type StopsListResponse } from '@tmlmobilidade/go-infrastructure-pckg-types';
import { DataTable, type DataTableColumn, DataTableScroller, DeleteButton, Section, Select, useStandardFormWatch } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

/* * */

export function SchoolsDetailStops() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const { capabilities, form } = useSchoolsDetailFormContext();
	const { data: stopsData, isLoading } = useSchoolsDetailStopsData();

	const stopsValue = useStandardFormWatch({ control: form.control, defaultValue: [], name: 'stops' });

	//
	// B. Transform data

	const associatedStops = useMemo(() => stopsData.filter(stop => stopsValue.includes(stop._id)), [stopsData, stopsValue]);

	const stopsAsSelectData = useMemo(() => {
		return stopsData
			.filter(stop => !stopsValue.includes(stop._id))
			.map(stop => ({ label: `[${stop._id}] ${stop.name}`, value: stop._id }));
	}, [stopsData, stopsValue]);

	//
	// C. Handle actions

	const handleChangeStops = (value: string[]) => {
		form.setValue('stops', value, { shouldDirty: true, shouldValidate: true });
	};

	//
	// D. Render components

	const columns: DataTableColumn<StopsListResponse>[] = [
		{
			accessor: 'actions',
			render: stop => <DeleteButton isDisabled={!capabilities.editEnabled} onDelete={() => handleChangeStops(stopsValue.filter(id => id !== stop._id))} />,
			title: t('schools:detail.SchoolsDetailStops.columns.actions'),
			width: 80,
		},
		{ accessor: '_id', title: t('schools:detail.SchoolsDetailStops.columns.id'), width: 100 },
		{ accessor: 'name', title: t('schools:detail.SchoolsDetailStops.columns.name'), width: 'fill' },
		{ accessor: 'location.secondary.name', title: t('schools:detail.SchoolsDetailStops.columns.location_secondary_name'), width: 180 },
		{ accessor: 'location.tertiary.name', title: t('schools:detail.SchoolsDetailStops.columns.location_tertiary_name'), width: 220 },
	];

	return (
		<Section gap="md" padding="none">
			<Select
				data={stopsAsSelectData}
				disabled={!capabilities.editEnabled || isLoading}
				label={t('schools:detail.SchoolsDetailStops.select.label')}
				onChange={stopId => stopId && handleChangeStops([...stopsValue, stopId])}
				placeholder={t('schools:detail.SchoolsDetailStops.select.placeholder')}
				value={null}
			/>
			<DataTableScroller>
				<DataTable columns={columns} isLoading={isLoading} records={associatedStops} rowIdAccessor="_id" withTopBorder />
			</DataTableScroller>
		</Section>
	);
}
