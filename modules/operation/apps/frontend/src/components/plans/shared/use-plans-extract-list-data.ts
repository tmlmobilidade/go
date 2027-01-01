'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type PlansListFilters, type PlansListItem } from '@tmlmobilidade/go-operation-pckg-types';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

/* * */

interface UsePlansExtractListDataReturnType {
	data: PlansListItem[]
	error: null | string
	isLoading: boolean
	isValidating: boolean
	timestamp: null | undefined | UnixMilliseconds
}

/**
 * Fetch plans available to an extract flow for the selected agencies.
 */
export function usePlansExtractListData(agencyIds: string[]): UsePlansExtractListDataReturnType {
	//

	//
	// A. Setup query

	const query = useMemo<null | PlansListFilters>(() => agencyIds.length ? ({
		agency_ids: agencyIds,
		temporal_statuses: ['active', 'expired', 'upcoming'],
	}) : null, [agencyIds]);

	//
	// B. Fetch data

	const { data, error, isLoading, isValidating } = useSWR<ApiResponse<PlansListItem[]>>(
		query ? [API_REGISTRY.operation.PLANS_LIST, query] : null,
		{
			fetcher: async ([url, request]: [string, PlansListFilters]) => await fetchApiData<PlansListItem[]>({ body: request, method: 'POST', url }),
			keepPreviousData: true,
			refreshInterval: 10_000,
		},
	);

	//
	// C. Return data

	return useMemo(() => ({
		data: data?.data ?? [],
		error: data?.error ?? (error instanceof Error ? error.message : null),
		isLoading,
		isValidating,
		timestamp: data?.timestamp ?? null,
	}), [data, error, isLoading, isValidating]);
}
