'use client';

import { useFilterStateText } from '@tmlmobilidade/ui';
import { useMemo } from 'react';

/* * */

interface UseRidesListFilterDepartureTimeReturnType {
	end: string
	isActive: boolean
	setEnd: (value: string) => void
	setStart: (value: string) => void
	start: string
}

/**
 * Optional daily departure window for the rides list, stored in the URL.
 */
export function useRidesListFilterDepartureTime(): UseRidesListFilterDepartureTimeReturnType {
	//

	const start = useFilterStateText('departure_time_start');
	const end = useFilterStateText('departure_time_end');

	return useMemo(() => ({
		end: end.value,
		isActive: start.isActive || end.isActive,
		setEnd: end.set,
		setStart: start.set,
		start: start.value,
	}), [end.isActive, end.set, end.value, start.isActive, start.set, start.value]);
}
