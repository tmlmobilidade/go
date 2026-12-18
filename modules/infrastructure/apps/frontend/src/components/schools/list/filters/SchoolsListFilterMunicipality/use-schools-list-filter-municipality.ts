'use client';

import { useFilterStateList, type UseFilterStateListReturnType } from '@tmlmobilidade/ui';
import { useMemo } from 'react';

import { useSchoolsListAllData } from '../../use-schools-list-all-data';

/**
 * Hook to manage the municipality filter for the schools list filter bar.
 * @returns The filter state management object.
 */
export function useSchoolsListFilterMunicipality(): UseFilterStateListReturnType {
	const allSchools = useSchoolsListAllData();

	const options = useMemo(() => Array.from(new Map(allSchools.map(item => [item.municipality_id, item.municipality_name])))
		.filter(([id]) => Boolean(id))
		.map(([value, label]) => ({ label, value }))
		.sort((a, b) => a.label.localeCompare(b.label, 'pt')), [allSchools]);

	return useFilterStateList(
		'municipality_ids',
		options.map(option => option.value),
		options,
	);
}
