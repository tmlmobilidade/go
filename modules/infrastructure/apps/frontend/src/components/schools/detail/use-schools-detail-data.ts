'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type School } from '@tmlmobilidade/go-types-infrastructure';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

import { useSchoolsDetailSchoolId } from './use-schools-detail-school-id';

/* * */

interface UseSchoolsDetailDataReturnType {
	data: School
	error: null | string
	isLoading: boolean
	isValidating: boolean
	mutate: (newData?: ApiResponse<School>) => void
	timestamp: null | UnixMilliseconds
}

/* * */

export function useSchoolsDetailData(): UseSchoolsDetailDataReturnType {
	//

	//
	// A. Setup variables

	const { schoolId } = useSchoolsDetailSchoolId();

	//
	// B. Fetch data

	const { data, error, isLoading, isValidating, mutate } = useSWR<ApiResponse<School>>(schoolId && API_REGISTRY.infrastructure.SCHOOLS_GET(schoolId), {
		fetcher: async (url: string) => await fetchApiData<School>({ url }),
		refreshInterval: 600_000, // 10 minutes
	});

	//
	// C. Return data

	return useMemo(() => ({
		data: data?.data,
		error: data?.error ?? error?.message ?? null,
		isLoading,
		isValidating,
		mutate,
		timestamp: data?.timestamp,
	}), [data?.data, data?.error, data?.timestamp, error, isLoading, isValidating, mutate]);
};
