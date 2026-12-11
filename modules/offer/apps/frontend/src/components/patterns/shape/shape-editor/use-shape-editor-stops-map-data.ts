'use client';

/* * */

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type PatternsStopListItem } from '@tmlmobilidade/go-offer-pckg-types';
import { type ApiResponse } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

/* * */

interface UseShapeEditorStopsMapDataReturnType {
	data: PatternsStopListItem[]
	isLoading: boolean
}

/* * */

export function useShapeEditorStopsMapData(): UseShapeEditorStopsMapDataReturnType {
	//

	//
	// A. Fetch data

	const { data, isLoading } = useSWR<ApiResponse<PatternsStopListItem[]>>(API_REGISTRY.offer.PATTERNS_STOPS, {
		fetcher: async (url: string) => await fetchApiData<PatternsStopListItem[]>({ url }),
		refreshInterval: 600_000,
	});

	//
	// B. Return data

	return useMemo(() => ({
		data: data?.data ?? [],
		isLoading,
	}), [data?.data, isLoading]);

	//
}
