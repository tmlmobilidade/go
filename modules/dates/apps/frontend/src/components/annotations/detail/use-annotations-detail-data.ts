'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Annotation } from '@tmlmobilidade/go-types-dates';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR, { type KeyedMutator } from 'swr';

import { useAnnotationsDetailAnnotationId } from './use-annotations-detail-annotation-id';

/* * */

interface UseAnnotationsDetailDataReturnType {
	data: Annotation | null
	error: null | string
	isLoading: boolean
	isValidating: boolean
	mutate: KeyedMutator<ApiResponse<Annotation>>
	timestamp: null | undefined | UnixMilliseconds
}

/* * */

export function useAnnotationsDetailData(): UseAnnotationsDetailDataReturnType {
	//

	//
	// A. Setup variables

	const { annotationId } = useAnnotationsDetailAnnotationId();

	//
	// B. Fetch data

	const { data, error, isLoading, isValidating, mutate } = useSWR<ApiResponse<Annotation>>(annotationId ? API_REGISTRY.dates.ANNOTATIONS_DETAIL(annotationId) : null, {
		fetcher: async (url: string) => await fetchApiData<Annotation>({ url }),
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
