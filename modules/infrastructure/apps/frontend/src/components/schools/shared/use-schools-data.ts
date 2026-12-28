'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type SchoolsListItem } from '@tmlmobilidade/go-infrastructure-pckg-types';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

/* * */

interface UseSchoolsDataReturnType {
	data: SchoolsListItem[]
	error: null | string
	isLoading: boolean
	isValidating: boolean
	mutate: () => void
	timestamp: null | UnixMilliseconds
}

/**
 * Hook to fetch every school the user has access to, without list filters.
 * Useful for supplying data to filters or select components.
 * @returns An object containing the schools data.
 */
export function useSchoolsData(): UseSchoolsDataReturnType {
	//

	//
	// A. Fetch data

	const { data, error, isLoading, isValidating, mutate } = useSWR<ApiResponse<SchoolsListItem[]>>([API_REGISTRY.infrastructure.SCHOOLS_LIST, {}], {
		fetcher: async ([url, query]: [string, object]) => await fetchApiData<SchoolsListItem[]>({ body: query, method: 'POST', url }),
		refreshInterval: 600_000, // 10 minutes
	});

	//
	// B. Return data

	return useMemo(() => ({
		data: data?.data ?? [],
		error: data?.error ?? error?.message ?? null,
		isLoading,
		isValidating,
		mutate,
		timestamp: data?.timestamp ?? null,
	}), [data, error, isLoading, isValidating, mutate]);
}
