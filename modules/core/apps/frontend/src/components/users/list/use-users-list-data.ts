'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type UsersListItem } from '@tmlmobilidade/go-core-pckg-types';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData, useSearch } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

import { filterUsersByOrganization } from './filter-users-by-organization';
import { useUsersListFilterOrganization } from './UsersListFilterOrganization/use-users-list-filter-organization';
import { useUsersListFilterSearch } from './UsersListFilterSearch/use-users-list-filter-search';

/* * */

interface UseUsersListDataReturnType {
	data: undefined | UsersListItem[]
	error: null | string
	isLoading: boolean
	isValidating: boolean
	mutate: () => void
	timestamp: null | undefined | UnixMilliseconds
}

/* * */

export function useUsersListData(): UseUsersListDataReturnType {
	//

	//
	// A. Setup variables

	const filterSearch = useUsersListFilterSearch();
	const filterOrganization = useUsersListFilterOrganization();

	//
	// B. Fetch data

	const { data, error, isLoading, isValidating, mutate } = useSWR<ApiResponse<UsersListItem[]>>(API_REGISTRY.core.USERS_LIST, {
		fetcher: async (url: string) => await fetchApiData<UsersListItem[]>({ url }),
		refreshInterval: 10_000, // 10 seconds
	});

	//
	// C. Transform data

	const searchResultsData = useSearch<UsersListItem>({
		accessors: ['_id', 'full_name_normalized', 'email'],
		data: data?.data,
		query: filterSearch.value,
	});

	const filteredUsersData = useMemo(() => filterUsersByOrganization(
		searchResultsData,
		filterOrganization.value,
		filterOrganization.isActive,
	), [filterOrganization.isActive, filterOrganization.value, searchResultsData]);

	//
	// D. Return data

	return useMemo(() => ({
		data: filteredUsersData,
		error: error?.error,
		isLoading,
		isValidating,
		mutate,
		timestamp: data?.timestamp,
	}), [filteredUsersData, data?.timestamp, error, isLoading, isValidating, mutate]);
};
