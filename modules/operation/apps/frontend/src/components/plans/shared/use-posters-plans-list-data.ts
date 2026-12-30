'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type PostersPlansListItem } from '@tmlmobilidade/go-operation-pckg-types';
import { type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { type PlanSelectOption, toPlanSelectOption } from '@tmlmobilidade/go-ui-components';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

/* * */

interface UsePostersPlansListDataReturnType {
	data: PostersPlansListItem[]
	error: null | string
	isLoading: boolean
	isValidating: boolean
	mutate: () => void
	options: PlanSelectOption[]
	timestamp: null | undefined | UnixMilliseconds
}

/* * */

export function usePostersPlansListData(): UsePostersPlansListDataReturnType {
	//

	//
	// A. Fetch data

	const { data, error, isLoading, isValidating, mutate } = useSWR(API_REGISTRY.operation.PLANS_LIST_POSTERS_PLANS, {
		fetcher: async url => await fetchApiData<PostersPlansListItem[]>({ body: undefined, method: 'POST', url }),
		refreshInterval: 30_000, // 30 seconds
	});

	const posterPlansAsSelectOptions = useMemo(() => {
		if (!data?.data) return [];
		return data.data
			.sort((a, b) => b.active_from - a.active_from)
			.map(toPlanSelectOption);
	}, [data?.data]);

	//
	// B. Return data

	return useMemo(() => ({
		data: data?.data ?? [],
		error: data?.error ?? (error instanceof Error ? error.message : null),
		isLoading,
		isValidating,
		mutate,
		options: posterPlansAsSelectOptions,
		timestamp: data?.timestamp ?? null,
	}), [data?.data, data?.timestamp, error, isLoading, isValidating, mutate]);
}
