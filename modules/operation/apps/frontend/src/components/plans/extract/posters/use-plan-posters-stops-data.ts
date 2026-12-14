'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type PlanAgencyStop, type PlanStopsFilters } from '@tmlmobilidade/go-operation-pckg-types';
import { fetchApiData, type SelectDataItem } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

/* * */

interface UsePlanPostersStopsDataReturnType {
	hasError: boolean
	isLoading: boolean
	options: SelectDataItem[]
}

/* * */

export function usePlanPostersStopsData(availableAgencyIds: string[], selectedAgencyIds: string[]): UsePlanPostersStopsDataReturnType {
	//

	//
	// Load the stops when the modal receives its available agencies

	const { data, error, isLoading } = useSWR(
		availableAgencyIds.length ? [API_REGISTRY.operation.PLANS_LIST_STOPS, availableAgencyIds] as const : null,
		async ([url, ids]) => {
			const response = await fetchApiData<PlanAgencyStop[], PlanStopsFilters>({ body: { agency_ids: ids }, method: 'POST', url });
			if (response.error || !response.data) throw new Error(response.error ?? 'Could not load plan stops.');
			return response.data;
		},
	);

	//
	// Show only the stop references for the selected agencies

	const options = useMemo(() => {
		if (!data || !selectedAgencyIds.length) return [];

		return data.flatMap((stop) => {
			const references = stop.flags.filter(flag => flag.stop_id && flag.agency_ids.some(id => selectedAgencyIds.includes(id))).map(flag => flag.stop_id);
			if (!references.length) return [];

			const aliases = Array.from(new Set(references)).filter(id => id !== stop._id).sort();
			const label = `${stop._id} - ${stop.name}`;
			return [{ label: aliases.length ? `${label} (${aliases.join(', ')})` : label, value: stop._id }];
		}).sort((a, b) => a.label.localeCompare(b.label));
	}, [data, selectedAgencyIds]);

	//
	// Return the data

	return { hasError: !!error, isLoading, options };
}
