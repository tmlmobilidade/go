'use client';

import { type TicketingStatus, TicketingStatusValues } from '@tmlmobilidade/go-types-shared';
import { useFilterStateList, type UseFilterStateListReturnType } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Hook to manage the ticketing status filter for the rides list.
 * @returns The filter state management object.
 */
export function useRidesListFilterTicketingStatus(): UseFilterStateListReturnType<TicketingStatus> {
	//

	const { t } = useTranslation();

	const selectOptions = useMemo(() => TicketingStatusValues.map(item => ({
		label: t(`default:list.RidesListFilterTicketingStatus.options.${item}`),
		value: item,
	})), [t]);

	return useFilterStateList(
		'ticketing_status',
		[...TicketingStatusValues],
		selectOptions,
	);
}
