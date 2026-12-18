'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type School } from '@tmlmobilidade/go-types-operation';
import { type ApiResponse, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import useSWR from 'swr';

import { useSchoolsDetailSchoolId } from './use-schools-detail-school-id';

/* * */

interface UseSchoolsDetailSchoolDataReturnType {
	data: School | undefined
	error: null | string
	isLoading: boolean
	isValidating: boolean
	mutate: (newData?: ApiResponse<School>) => void
	timestamp: null | UnixMilliseconds
}

/* * */

export function useSchoolsDetailSchoolData(): UseSchoolsDetailSchoolDataReturnType {
	//

	//
	// A. Setup variables

	const { schoolId } = useSchoolsDetailSchoolId();

	//
	// B. Fetch data

	const { data, error, isLoading, isValidating, mutate } = useSWR<ApiResponse<School>>(schoolId && API_REGISTRY.infrastructure.SCHOOLS_DETAIL(schoolId), {
		fetcher: async (url: string) => await fetchApiData<School>({ url }),
		refreshInterval: 10_000, // 10 seconds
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
	}), [data?.data, data?.timestamp, error, isLoading, isValidating, mutate]);
};
