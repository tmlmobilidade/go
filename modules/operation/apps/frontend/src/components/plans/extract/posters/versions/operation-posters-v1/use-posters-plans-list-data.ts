'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type PlansListFilters, type PlansListItem } from '@tmlmobilidade/go-operation-pckg-types';
import { type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData, useSearch } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

/* * */

interface UsePostersPlansListDataReturnType {
	data: PlansListItem[]
	error: null | string
	isLoading: boolean
	isValidating: boolean
	mutate: () => void
	timestamp: null | UnixMilliseconds
}

/* * */

export function usePlansListData(): UsePostersPlansListDataReturnType {
	//

	//
	// A. Transform data

	const query = useMemo<PlansListFilters>(() => ({
		agency_ids: filterAgency.value,
		temporal_statuses: filterTemporalStatus.value,
	}), [filterAgency.value, filterSearch.value, filterTemporalStatus.value]);

	//
	// B. Fetch data

	const { data, error, isLoading, isValidating, mutate } = useSWR([API_REGISTRY.operation.PLANS_LIST, query], {
		fetcher: async ([url, query]) => await fetchApiData<PlansListItem[]>({ body: query, method: 'POST', url }),
		refreshInterval: 30_000, // 30 seconds
	});

	const searchResultsData = useSearch<PlansListItem>({
		accessors: ['_id'],
		data: data?.data,
		query: filterSearch.value,
	});

	const sortedSearchResultsData = useMemo(() => {
		return [...searchResultsData ?? []].sort((a, b) => b.active_from - a.active_from);
	}, [searchResultsData]);

	//
	// D. Return data

	return useMemo(() => ({
		data: sortedSearchResultsData,
		error: data?.error ?? (error instanceof Error ? error.message : null),
		isLoading,
		isValidating,
		mutate,
		timestamp: data?.timestamp ?? null,
	}), [sortedSearchResultsData, data?.timestamp, error, isLoading, isValidating, mutate]);
}
