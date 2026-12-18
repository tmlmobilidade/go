'use client';

import { useFilterStateText, type UseFilterStateTextReturnType } from '@tmlmobilidade/ui';

/**
 * Hook to manage the search filter for the schools list filter bar.
 * @returns The filter state management object.
 */
export function useSchoolsListFilterSearch(): UseFilterStateTextReturnType {
	return useFilterStateText('search');
}
