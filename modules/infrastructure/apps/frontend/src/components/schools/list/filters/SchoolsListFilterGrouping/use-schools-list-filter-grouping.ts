'use client';

import { useFilterStateList, type UseFilterStateListReturnType } from '@tmlmobilidade/ui';
import { useMemo } from 'react';

import { useSchoolsListAllData } from '../../use-schools-list-all-data';

/**
 * Hook to manage the grouping filter for the schools list filter bar.
 * @returns The filter state management object.
 */
export function useSchoolsListFilterGrouping(): UseFilterStateListReturnType {
	const allSchools = useSchoolsListAllData();

	const options = useMemo(() => Array.from(new Set(allSchools.map(item => item.grouping).filter(Boolean)))
		.map(item => ({ label: item, value: item }))
		.sort((a, b) => a.label.localeCompare(b.label, 'pt')), [allSchools]);

	return useFilterStateList(
		'groupings',
		options.map(option => option.value),
		options,
	);
}
