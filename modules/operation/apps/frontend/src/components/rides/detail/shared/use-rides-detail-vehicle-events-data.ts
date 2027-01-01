'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { type SimplifiedVehicleEvent } from '@tmlmobilidade/go-types-vehicle-events';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

import { useRidesDetailRideId } from './use-rides-detail-ride-id';

/* * */

interface UseRidesDetailVehicleEventsDataReturnType {
	data: SimplifiedVehicleEvent[]
	error: null | string
	isLoading: boolean
	isValidating: boolean
	timestamp: null | undefined | UnixMilliseconds
}

/* * */

export function useRidesDetailVehicleEventsData(): UseRidesDetailVehicleEventsDataReturnType {
	//

	//
	// A. Setup variables

	const { rideId } = useRidesDetailRideId();

	//
	// B. Fetch data

	const { data, error, isLoading, isValidating } = useSWR<ApiResponse<SimplifiedVehicleEvent[]>>(rideId && API_REGISTRY.operation.RIDES_DETAIL_VEHICLE_EVENTS(rideId), {
		fetcher: async (url: string) => await fetchApiData<SimplifiedVehicleEvent[]>({ url }),
		refreshInterval: 15_000, // 15 seconds
	});

	//
	// C. Return data

	return useMemo(() => ({
		data: data?.data ?? [],
		error: error?.error,
		isLoading,
		isValidating,
		timestamp: data?.timestamp,
	}), [data, error, isLoading, isValidating]);
};
