'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type HubV1ApiLine } from '@tmlmobilidade/go-types-hub';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

/* * */

interface UseLinesDataReturnType {
	data: HubV1ApiLine[]
	error: null | string
	isLoading: boolean
	isValidating: boolean
	linesByShortName: Map<string, HubV1ApiLine>
	mutate: () => void
	timestamp: null | undefined | UnixMilliseconds
}

/* * */

export function useLinesData(): UseLinesDataReturnType {
	//

	//
	// A. Fetch data

	const { data, error, isLoading, isValidating, mutate } = useSWR<ApiResponse<HubV1ApiLine[]>>(API_REGISTRY.hub.NETWORK_LINES('0XJC9'), {
		fetcher: async url => await fetchApiData<HubV1ApiLine[]>({ options: { credentials: 'omit' }, url }),
	});

	//
	// B. Build line lookups

	const linesByShortName = useMemo(() => new Map((data?.data ?? []).map(line => [line.short_name, line])), [data?.data]);

	//
	// C. Return data

	return useMemo(() => ({
		data: data?.data ?? [],
		error: data?.error ?? (error instanceof Error ? error.message : null),
		isLoading,
		isValidating,
		linesByShortName,
		mutate,
		timestamp: data?.timestamp ?? null,
	}), [data?.data, data?.error, data?.timestamp, error, isLoading, isValidating, linesByShortName, mutate]);

	//
}
