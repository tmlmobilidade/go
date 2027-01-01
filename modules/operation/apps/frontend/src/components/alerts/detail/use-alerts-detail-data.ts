'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Alert } from '@tmlmobilidade/go-types-operation';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

import { useAlertsDetailAlertId } from './use-alerts-detail-alert-id';

/* * */

interface UseAlertsDetailDataReturnType {
	data: Alert | null | undefined
	error: null | string
	isLoading: boolean
	isValidating: boolean
	mutate: (newData?: ApiResponse<Alert>) => void
	timestamp: null | undefined | UnixMilliseconds
}

/* * */

export function useAlertsDetailData(): UseAlertsDetailDataReturnType {
	//

	//
	// A. Setup variables

	const { alertId } = useAlertsDetailAlertId();

	//
	// B. Fetch data

	const { data, error, isLoading, isValidating, mutate } = useSWR<ApiResponse<Alert>>(alertId && API_REGISTRY.operation.ALERTS_DETAIL_DETAIL(alertId), {
		fetcher: async (url: string) => await fetchApiData<Alert>({ url }),
		refreshInterval: 30_000, // 30 seconds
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
	}), [data, error, isLoading, isValidating]);
};
