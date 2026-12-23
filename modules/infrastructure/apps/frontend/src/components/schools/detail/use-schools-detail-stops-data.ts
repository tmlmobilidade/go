'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type StopsListResponse } from '@tmlmobilidade/go-infrastructure-pckg-types';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

/* * */

interface UseSchoolsDetailStopsDataReturnType {
	data: StopsListResponse[]
	error: null | string
	isLoading: boolean
	timestamp: null | UnixMilliseconds
}

/**
 * Hook to fetch every stop the user has access to, without list filters.
 * Useful for supplying data to the associated stops of a school.
 * @returns An object containing the stops data.
 */
export function useSchoolsDetailStopsData(): UseSchoolsDetailStopsDataReturnType {
	//

	//
	// A. Fetch data

	const { data, error, isLoading } = useSWR<ApiResponse<StopsListResponse[]>>([API_REGISTRY.infrastructure.STOPS_LIST, {}], {
		fetcher: async ([url, query]: [string, object]) => await fetchApiData<StopsListResponse[]>({ body: query, method: 'POST', url }),
		refreshInterval: 600_000, // 10 minutes
	});

	//
	// B. Return data

	return useMemo(() => ({
		data: data?.data ?? [],
		error: data?.error ?? error?.message ?? null,
		isLoading,
		timestamp: data?.timestamp ?? null,
	}), [data, error, isLoading]);
}
