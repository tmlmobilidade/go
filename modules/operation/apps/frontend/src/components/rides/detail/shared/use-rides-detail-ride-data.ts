'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type ControllerRidesDetailRideItem } from '@tmlmobilidade/go-operation-pckg-types';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

import { useRidesDetailRideId } from './use-rides-detail-ride-id';

/* * */

interface UseRidesDetailRideDataReturnType {
	data: ControllerRidesDetailRideItem | null | undefined
	error: null | string
	isLoading: boolean
	isValidating: boolean
	mutate: () => void
	timestamp: null | undefined | UnixMilliseconds
}

/* * */

export function useRidesDetailRideData(): UseRidesDetailRideDataReturnType {
	//

	//
	// A. Setup variables

	const { rideId } = useRidesDetailRideId();

	//
	// B. Fetch data

	const { data, error, isLoading, isValidating, mutate } = useSWR<ApiResponse<ControllerRidesDetailRideItem>>(rideId && API_REGISTRY.operation.RIDES_DETAIL_RIDE(rideId), {
		fetcher: async (url: string) => await fetchApiData<ControllerRidesDetailRideItem>({ url }),
		refreshInterval: 15_000, // 15 seconds
	});

	//
	// C. Return data

	return useMemo(() => ({
		data: data?.data,
		error: error?.error,
		isLoading,
		isValidating,
		mutate,
		timestamp: data?.timestamp,
	}), [data, error, isLoading, isValidating, mutate]);
};
