'use client';

import { type SchoolCycle, SchoolCycleValues } from '@tmlmobilidade/go-types-infrastructure';
import { useFilterStateList, type UseFilterStateListReturnType } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Hook to manage the cycle filter for the schools list filter bar.
 * @returns The filter state management object.
 */
export function useSchoolsListFilterCycle(): UseFilterStateListReturnType<SchoolCycle> {
	const { t } = useTranslation();

	const options = useMemo(() => SchoolCycleValues.map(item => ({
		label: t(`schools:list.SchoolsListFilterCycle.options.${item}`),
		value: item,
	})), [t]);

	return useFilterStateList('cycles', [...SchoolCycleValues], options);
}
