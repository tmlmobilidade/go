'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type RideAcceptance } from '@tmlmobilidade/go-types-operation';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

import { useRidesDetailRideId } from '../shared/use-rides-detail-ride-id';

/* * */

interface UseRideAcceptanceDataReturnType {
	data: null | RideAcceptance | undefined
	error: null | string
	isLoading: boolean
	isValidating: boolean
	mutate: (data?: ApiResponse<RideAcceptance>) => void
	timestamp: null | undefined | UnixMilliseconds
}

/* * */

export function useRideAcceptanceData(): UseRideAcceptanceDataReturnType {
	//

	//
	// A. Setup variables

	const { rideId } = useRidesDetailRideId();

	//
	// B. Fetch data

	const { data, error, isLoading, isValidating, mutate } = useSWR<ApiResponse<RideAcceptance>>(rideId && API_REGISTRY.operation.RIDE_ACCEPTANCES_DETAIL(rideId), {
		fetcher: async (url: string) => await fetchApiData<RideAcceptance>({ url }),
		refreshInterval: 10_000, // 10 seconds
	});

	//
	// C. Return data

	return useMemo(() => ({
		data: data?.data,
		error: data?.error ?? error?.error,
		isLoading,
		isValidating,
		mutate,
		timestamp: data?.timestamp,
	}), [data, error, isLoading, isValidating, mutate]);
};
