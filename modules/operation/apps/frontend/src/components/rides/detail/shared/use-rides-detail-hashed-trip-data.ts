'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type HashedTrip } from '@tmlmobilidade/go-types-operation';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWRImmutable from 'swr/immutable';

import { useRidesDetailRideId } from './use-rides-detail-ride-id';

/* * */

interface UseRidesDetailHashedTripDataReturnType {
	data: HashedTrip[] | null | undefined
	error: null | string
	isLoading: boolean
	isValidating: boolean
	timestamp: null | undefined | UnixMilliseconds
}

/* * */

export function useRidesDetailHashedTripData(): UseRidesDetailHashedTripDataReturnType {
	//

	//
	// A. Setup variables

	const { rideId } = useRidesDetailRideId();

	//
	// B. Fetch data

	const { data, error, isLoading, isValidating } = useSWRImmutable<ApiResponse<HashedTrip[]>>(rideId && API_REGISTRY.operation.RIDES_DETAIL_HASHED_TRIP(rideId), {
		fetcher: async (url: string) => await fetchApiData<HashedTrip[]>({ url }),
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
