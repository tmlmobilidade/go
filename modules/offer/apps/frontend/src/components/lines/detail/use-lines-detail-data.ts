'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type PopulatedLine } from '@tmlmobilidade/go-offer-pckg-types';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR, { type KeyedMutator } from 'swr';

/* * */

interface UseLinesDetailDataReturnType {
	data: PopulatedLine | undefined
	error: null | string
	isLoading: boolean
	isValidating: boolean
	mutate: KeyedMutator<ApiResponse<PopulatedLine>>
	timestamp: null | undefined | UnixMilliseconds
}

/* * */

export function useLinesDetailData(lineId: string): UseLinesDetailDataReturnType {
	//
	// A. Fetch data

	const { data, error, isLoading, isValidating, mutate } = useSWR<ApiResponse<PopulatedLine>>(lineId ? API_REGISTRY.offer.LINES_DETAIL(lineId) : null, {
		fetcher: async (url: string) => await fetchApiData<PopulatedLine>({ url }),
		refreshInterval: 10_000,
	});

	//
	// B. Return data

	return useMemo(() => ({
		data: data?.error || error ? undefined : data?.data,
		error: data?.error ?? error?.message ?? null,
		isLoading,
		isValidating,
		mutate,
		timestamp: data?.timestamp ?? null,
	}), [data, error, isLoading, isValidating, mutate]);
}
