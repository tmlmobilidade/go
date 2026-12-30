'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type PlansAgencyItem } from '@tmlmobilidade/go-operation-pckg-types';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { type SelectDataItem } from '@tmlmobilidade/go-ui-components';
import { fetchApiData, toAgencySelectItem } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

/* * */

interface PlansAgenciesDataReturnType {
	data: PlansAgencyItem[]
	error: null | string
	ids: string[]
	isLoading: boolean
	options: SelectDataItem[]
	timestamp: null | undefined | UnixMilliseconds
}

/**
 * Hook to fetch agencies data. Useful for supplying data
 * to filters or select components.
 * @returns An object containing the agencies data.
 */
export function usePlansAgenciesData(): PlansAgenciesDataReturnType {
	//

	//
	// A. Fetch data

	const { data, error, isLoading } = useSWR<ApiResponse<PlansAgencyItem[]>>(API_REGISTRY.operation.PLANS_LIST_AGENCIES, {
		fetcher: async (url: string) => await fetchApiData<PlansAgencyItem[]>({ method: 'GET', url: url }),
		refreshInterval: 300_000, // 5 minutes
	});

	const plansAgenciesAsSelectOptions = useMemo(() => {
		return [...data?.data ?? []]
			.sort((a, b) => a.name.localeCompare(b.name))
			.map(toAgencySelectItem);
	}, [data?.data]);

	//
	// B. Return data

	return useMemo(() => {
		const agencies = data?.data ?? [];
		return {
			data: agencies,
			error: data?.error ?? error?.message ?? null,
			ids: agencies.map(agency => agency._id),
			isLoading,
			options: plansAgenciesAsSelectOptions,
			timestamp: data?.timestamp ?? null,
		};
	}, [data, error, isLoading]);
};
