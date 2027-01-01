'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Event } from '@tmlmobilidade/go-types-offer';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR, { type KeyedMutator } from 'swr';

import { useEventsDetailEventId } from './use-events-detail-event-id';

/* * */

interface UseEventsDetailDataReturnType {
	data: Event | null
	error: null | string
	isLoading: boolean
	isValidating: boolean
	mutate: KeyedMutator<ApiResponse<Event>>
	timestamp: null | undefined | UnixMilliseconds
}

/* * */

export function useEventsDetailData(): UseEventsDetailDataReturnType {
	//

	//
	// A. Setup variables

	const { eventId } = useEventsDetailEventId();

	//
	// B. Fetch data

	const { data, error, isLoading, isValidating, mutate } = useSWR<ApiResponse<Event>>(eventId ? API_REGISTRY.offer.EVENTS_DETAIL(eventId) : null, {
		fetcher: async (url: string) => await fetchApiData<Event>({ url }),
	});

	//
	// C. Return data

	return useMemo(() => ({
		data: data?.data ?? null,
		error: data?.error ?? error?.message ?? null,
		isLoading,
		isValidating,
		mutate,
		timestamp: data?.timestamp ?? null,
	}), [data, error, isLoading, isValidating, mutate]);
}
