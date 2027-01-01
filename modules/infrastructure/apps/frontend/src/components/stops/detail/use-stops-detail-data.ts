'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Stop } from '@tmlmobilidade/go-types-infrastructure';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

import { useStopsDetailStopId } from './use-stops-detail-stop-id';

/* * */

interface UseStopsDetailDataReturnType {
	data: Stop
	error: null | string
	isLoading: boolean
	isValidating: boolean
	mutate: (newData?: ApiResponse<Stop>) => void
	timestamp: null | undefined | UnixMilliseconds
}

/* * */

export function useStopsDetailData(): UseStopsDetailDataReturnType {
	//

	//
	// A. Setup variables

	const { stopId } = useStopsDetailStopId();

	//
	// B. Fetch data

	const { data, error, isLoading, isValidating, mutate } = useSWR<ApiResponse<Stop>>(stopId && API_REGISTRY.infrastructure.STOPS_GET(String(stopId)), {
		fetcher: async (url: string) => await fetchApiData<Stop>({ url }),
		refreshInterval: 600_000, // 10 minutes
	});

	//
	// C. Return data

	return useMemo(() => ({
		data: data?.data,
		error: data?.error ?? error?.message ?? null,
		isLoading,
		isValidating,
		mutate,
		timestamp: data?.timestamp,
	}), [data?.data, data?.error, data?.timestamp, error, isLoading, isValidating, mutate]);
};
