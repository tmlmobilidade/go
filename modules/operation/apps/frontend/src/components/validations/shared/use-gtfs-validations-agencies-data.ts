'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type GtfsValidationsAgencyItem, type GtfsValidationsAgencyRequest } from '@tmlmobilidade/go-operation-pckg-types';
import { type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { type SelectDataItem } from '@tmlmobilidade/go-ui-components';
import { fetchApiData, toAgencySelectItem } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

/* * */

interface UseGtfsValidationsAgenciesDataReturnType {
	data: GtfsValidationsAgencyItem[]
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
export function useGtfsValidationsAgenciesData(query: GtfsValidationsAgencyRequest): UseGtfsValidationsAgenciesDataReturnType {
	//

	//
	// A. Fetch data

	const { data, error, isLoading, isValidating } = useSWR([API_REGISTRY.operation.GTFS_VALIDATIONS_LIST_AGENCIES, query], {
		fetcher: async ([url, query]) => await fetchApiData<GtfsValidationsAgencyItem[]>({ body: query, method: 'POST', url }),
		refreshInterval: 300_000, // 5 minutes
	});

	//
	// C. Transform data

	const idsData = useMemo(() => {
		// Skip if no data is available
		if (!data?.data?.length) return [];
		// Map data to array of IDs
		return data.data.map(item => item._id);
	}, [data?.data]);

	const optionsData = useMemo(() => {
		// Skip if no data is available
		if (!data?.data?.length) return [];
		// Map data to SelectDataItem format
		return data.data.map(toAgencySelectItem);
	}, [data?.data]);

	//
	// D. Return value

	return useMemo(() => ({
		data: data?.data,
		error: error?.error,
		ids: idsData,
		isLoading,
		options: optionsData,
		timestamp: data?.timestamp ?? null,
	}), [data?.data, error?.error, idsData, isLoading, isValidating, optionsData, data?.timestamp]);
};
