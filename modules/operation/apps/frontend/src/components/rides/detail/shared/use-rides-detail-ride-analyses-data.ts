'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type RideAnalysesRegistry } from '@tmlmobilidade/go-types-operation';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

import { useRidesDetailRideId } from './use-rides-detail-ride-id';

/* * */

interface UseRidesDetailRideAnalysesDataReturnType {
	data: null | RideAnalysesRegistry | undefined
	error: null | string
	isLoading: boolean
	isValidating: boolean
	timestamp: null | undefined | UnixMilliseconds
}

/* * */

export function useRidesDetailRideAnalysesData(): UseRidesDetailRideAnalysesDataReturnType {
	//

	//
	// A. Setup variables

	const { rideId } = useRidesDetailRideId();

	//
	// B. Fetch data

	const { data, error, isLoading, isValidating } = useSWR<ApiResponse<RideAnalysesRegistry>>(rideId && API_REGISTRY.operation.RIDES_DETAIL_ANALYSES(rideId), {
		fetcher: async (url: string) => await fetchApiData<RideAnalysesRegistry>({ url }),
		refreshInterval: 30_000, // 30 seconds
	});

	//
	// C. Return data

	return useMemo(() => ({
		data: data?.data,
		error: error?.error,
		isLoading,
		isValidating,
		timestamp: data?.timestamp,
	}), [data, error, isLoading, isValidating]);
};
