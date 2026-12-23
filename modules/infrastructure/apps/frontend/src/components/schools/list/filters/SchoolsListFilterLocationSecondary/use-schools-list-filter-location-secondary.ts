'use client';

import { useFilterStateList, type UseFilterStateListReturnType } from '@tmlmobilidade/ui';
import { useMemo } from 'react';

import { useSchoolsData } from '../../../shared/use-schools-data';

/**
 * Hook to manage the Location Secondary filter for the schools list.
 * @returns The filter state management object.
 */
export function useSchoolsListFilterLocationSecondary(): UseFilterStateListReturnType {
	const { data: allSchools } = useSchoolsData();

	const options = useMemo(() => Array.from(new Map(allSchools.map(item => [String(item.location.secondary.osm_id), item.location.secondary.name])))
		.map(([value, label]) => ({ label, value }))
		.sort((a, b) => a.label.localeCompare(b.label, 'pt')), [allSchools]);

	return useFilterStateList(
		'location_secondary',
		options.map(option => option.value),
		options,
	);
}
