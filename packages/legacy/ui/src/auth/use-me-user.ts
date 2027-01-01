'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type MeUser } from '@tmlmobilidade/go-types-core';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

/* * */

interface UseMeUserReturnType {
	data: MeUser
	error: null | string
	isLoading: boolean
	isValidating: boolean
	mutate: (data?: ApiResponse<MeUser>) => void
	timestamp: null | undefined | UnixMilliseconds
}

/* * */

export function useMeUser(): UseMeUserReturnType {
	//

	//
	// A. Fetch data

	const { data, error, isLoading, isValidating, mutate } = useSWR(API_REGISTRY.core.ME_LIST_ME_USER, {
		fetcher: async (url: string) => await fetchApiData<MeUser>({ url }),
		refreshInterval: 60_000, // 1 minute
	});

	//
	// B. Return data

	return useMemo(() => ({
		data: data?.data,
		error: error?.error,
		isLoading,
		isValidating,
		mutate,
		timestamp: data?.timestamp,
	}), [data, error, isLoading, isValidating, mutate]);
};
