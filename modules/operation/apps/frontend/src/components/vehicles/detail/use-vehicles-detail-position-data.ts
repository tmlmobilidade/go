'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { RIDES_MAP_POSITION_MAX_AGE_MS } from '@tmlmobilidade/go-operation-pckg-types';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { type SimplifiedVehicleEvent } from '@tmlmobilidade/go-types-vehicle-events';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

import { useVehiclesDetailVehicleId } from './use-vehicles-detail-vehicle-id';

/* * */

interface UseVehiclesDetailPositionDataReturnType {
	data: null | SimplifiedVehicleEvent
	error: null | string
	isLoading: boolean
	isStale: boolean
	isValidating: boolean
	timestamp: null | UnixMilliseconds
}

/* * */

function isStalePosition(response?: ApiResponse<SimplifiedVehicleEvent>) {
	return !!response?.data && response.timestamp - response.data.created_at > RIDES_MAP_POSITION_MAX_AGE_MS;
}

/* * */

export function useVehiclesDetailPositionData(): UseVehiclesDetailPositionDataReturnType {
	//

	//
	// A. Setup variables

	const { vehicleId } = useVehiclesDetailVehicleId();

	//
	// B. Fetch data

	const { data, error, isLoading, isValidating } = useSWR<ApiResponse<SimplifiedVehicleEvent>>(vehicleId ? API_REGISTRY.operation.VEHICLES_DETAIL_LAST_EVENT(vehicleId) : null, {
		fetcher: async (url: string) => await fetchApiData<SimplifiedVehicleEvent>({ url }),
		refreshInterval: response => response?.data && !isStalePosition(response) ? 5_000 : 30_000,
	});

	//
	// C. Return data

	return useMemo(() => ({
		data: data?.data ?? null,
		error: data?.status_code === '404' ? null : data?.error ?? error?.message ?? null,
		isLoading,
		isStale: isStalePosition(data),
		isValidating,
		timestamp: data?.timestamp ?? null,
	}), [data, error, isLoading, isValidating]);
};
