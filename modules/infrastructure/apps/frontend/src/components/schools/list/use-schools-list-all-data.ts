'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type SchoolsListItem } from '@tmlmobilidade/go-infrastructure-pckg-types';
import { type ApiResponse } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import useSWR from 'swr';

/**
 * Returns every school the user can read, without filters.
 * Used to build the filter options so they don't shrink when other filters are active.
 */
export function useSchoolsListAllData(): SchoolsListItem[] {
	const { data } = useSWR<ApiResponse<SchoolsListItem[]>>([API_REGISTRY.infrastructure.SCHOOLS_LIST, {}], {
		fetcher: async ([url, query]) => await fetchApiData<SchoolsListItem[]>({ body: query, method: 'POST', url }),
	});
	return data?.data ?? [];
}
