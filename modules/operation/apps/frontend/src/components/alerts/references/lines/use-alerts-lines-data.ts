'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type AlertsLinesFilters, AlertsLinesFiltersSchema, type AlertsLinesItem } from '@tmlmobilidade/go-operation-pckg-types';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

import { useReferencesEditorContext } from '../shared/ReferencesEditor.context';

/* * */

interface UseAlertsLinesDataReturnType {
	data: AlertsLinesItem[]
	error: null | string
	isLoading: boolean
	isValidating: boolean
	timestamp: null | undefined | UnixMilliseconds
}

/* * */

export function useAlertsLinesData(): UseAlertsLinesDataReturnType {
	//

	//
	// A. Setup variables

	const referencesEditorContext = useReferencesEditorContext();

	//
	// B. Transform data

	const query = useMemo<AlertsLinesFilters>(() => {
		return AlertsLinesFiltersSchema.parse({
			agency_id: referencesEditorContext.data.selected_agency_id,
			start_time_scheduled_end: referencesEditorContext.data.active_period_end_date,
			start_time_scheduled_start: referencesEditorContext.data.active_period_start_date,
		});
	}, [referencesEditorContext.data.active_period_end_date, referencesEditorContext.data.active_period_start_date, referencesEditorContext.data.selected_agency_id]);

	//
	// C. Fetch data

	const { data, error, isLoading, isValidating } = useSWR<ApiResponse<AlertsLinesItem[]>>([API_REGISTRY.operation.ALERTS_LIST_LINES, query], {
		fetcher: async ([url, query]) => await fetchApiData<AlertsLinesItem[]>({ body: query, method: 'POST', url }),
		refreshInterval: 300_000, // 5 minutes
	});

	//
	// D. Return data

	return useMemo(() => ({
		data: data?.data ?? [],
		error: error?.error,
		isLoading,
		isValidating,
		timestamp: data?.timestamp,
	}), [data, error, isLoading, isValidating]);
};
