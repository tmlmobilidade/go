'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type SchoolsListFilters, type SchoolsListItem } from '@tmlmobilidade/go-infrastructure-pckg-types';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData, useSearch } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

import { useSchoolsListFilterCycle } from './filters/SchoolsListFilterCycle/use-schools-list-filter-cycle';
import { useSchoolsListFilterGrouping } from './filters/SchoolsListFilterGrouping/use-schools-list-filter-grouping';
import { useSchoolsListFilterLocationSecondary } from './filters/SchoolsListFilterLocationSecondary/use-schools-list-filter-location-secondary';
import { useSchoolsListFilterSearch } from './filters/SchoolsListFilterSearch/use-schools-list-filter-search';

/* * */

interface UseSchoolsListDataReturnType {
	data: SchoolsListItem[]
	error: null | string
	isLoading: boolean
	isValidating: boolean
	mutate: () => void
	timestamp: null | UnixMilliseconds
}

/* * */

export function useSchoolsListData(): UseSchoolsListDataReturnType {
	//

	//
	// A. Setup variables

	const filterCycle = useSchoolsListFilterCycle();
	const filterGrouping = useSchoolsListFilterGrouping();
	const filterLocationSecondary = useSchoolsListFilterLocationSecondary();
	const filterSearch = useSchoolsListFilterSearch();

	//
	// B. Transform data

	const query = useMemo<SchoolsListFilters>(() => ({
		cycles: filterCycle.value,
		groupings: filterGrouping.value,
		location_secondary_ids: filterLocationSecondary.value,
	}), [filterCycle.value, filterGrouping.value, filterLocationSecondary.value]);

	//
	// C. Fetch data

	const { data, error, isLoading, isValidating, mutate } = useSWR<ApiResponse<SchoolsListItem[]>>([API_REGISTRY.infrastructure.SCHOOLS_LIST, query], {
		fetcher: async ([url, query]) => await fetchApiData<SchoolsListItem[]>({ body: query, method: 'POST', url }),
		refreshInterval: 600_000, // 10 minutes
	});

	//
	// D. Transform data

	const searchResultsData = useSearch<SchoolsListItem>({
		accessors: ['_id', 'name', 'grouping'],
		data: data?.data,
		query: filterSearch.value,
	});

	//
	// E. Return data

	return useMemo(() => ({
		data: searchResultsData,
		error: data?.error ?? error?.message ?? null,
		isLoading,
		isValidating,
		mutate,
		timestamp: data?.timestamp,
	}), [data, error, isLoading, isValidating, mutate, searchResultsData]);
};
