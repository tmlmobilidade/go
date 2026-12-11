'use client';

/* * */

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Stop, type StopId } from '@tmlmobilidade/go-types-infrastructure';
import { fetchApiData, Select, useToast } from '@tmlmobilidade/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ShapeEditorStopSelectOption } from '../ShapeEditorStopSelectOption';
import { useShapeEditorStopsMapData } from '../use-shape-editor-stops-map-data';
import { createStopOptions, filterStopSearchResults } from './stop-options';

/* * */

interface ShapeEditorStopSelectProps {
	disabled?: boolean
	excludeStopIds?: StopId[]
	label?: string
	onChange: (stop: null | Stop) => void
	value: null | Stop
}

/* * */

const MIN_SEARCH_LENGTH = 2;

export function ShapeEditorStopSelect({ disabled, excludeStopIds = [], label, onChange, value }: ShapeEditorStopSelectProps) {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const [isLoading, setIsLoading] = useState(false);
	const [searchValue, setSearchValue] = useState('');
	const stopsMapData = useShapeEditorStopsMapData();

	//
	// B. Transform data

	const results = useMemo(() => filterStopSearchResults(stopsMapData.data, searchValue), [searchValue, stopsMapData.data]);
	const options = useMemo(() => createStopOptions({
		excludeStopIds,
		results,
		value: value ? { _id: value._id, name: value.name } : null,
	}), [excludeStopIds, results, value]);
	const stopsById = useMemo(() => new Map(
		[...stopsMapData.data, ...(value ? [value] : [])].map(stop => [String(stop._id), stop]),
	), [stopsMapData.data, value]);

	//
	// C. Handle actions

	const handleChange = async (stopId: null | string) => {
		if (!stopId) {
			onChange(null);
			return;
		}

		setIsLoading(true);
		const response = await fetchApiData<Stop>({ url: API_REGISTRY.offer.PATTERNS_STOPS_DETAIL(stopId) });
		setIsLoading(false);

		if (response.error || !response.data) {
			useToast.error({ message: response.error ?? t('patterns:shape.ShapeEditorStopSelect.load_stop_error'), title: t('patterns:shape.ShapeEditorStopSelect.load_stop_error') });
			return;
		}

		onChange(response.data);
	};

	//
	// D. Render component

	return (
		<Select
			data={options}
			disabled={disabled}
			filter={({ options }) => options}
			label={label}
			loading={isLoading || stopsMapData.isLoading}
			nothingFoundMessage={searchValue.trim().length < MIN_SEARCH_LENGTH
				? t('patterns:shape.ShapeEditorStopSelect.min_search_hint')
				: t('patterns:shape.ShapeEditorStopSelect.no_results')}
			onChange={stopId => void handleChange(stopId)}
			onSearchChange={setSearchValue}
			placeholder={t('patterns:shape.ShapeEditorStopSelect.search_stop')}
			renderOption={({ option }) => {
				const stop = stopsById.get(option.value);
				return stop ? <ShapeEditorStopSelectOption stop={stop} /> : option.label;
			}}
			searchValue={searchValue}
			value={value ? String(value._id) : null}
			w="100%"
		/>
	);

	//
}
