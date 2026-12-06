'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type YearPeriod } from '@tmlmobilidade/go-types-offer';
import { type ApiResponse } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';
import useSWR from 'swr';

/* * */

interface PeriodsContextState {
	data: {
		raw: YearPeriod[]
	}
}

/* * */

const PeriodsContext = createContext<PeriodsContextState | undefined>(undefined);

export function usePeriodsContext() {
	const context = useContext(PeriodsContext);
	if (!context) {
		throw new Error('usePeriodsContext must be used within a PeriodsContextProvider');
	}
	return context;
}

/* * */

export const PeriodsContextProvider = ({ agencyId, children }: PropsWithChildren<{ agencyId?: string }>) => {
	//

	//
	// A. Fetch data

	const { data: periodsData } = useSWR<ApiResponse<YearPeriod[]>>(API_REGISTRY.offer.YEAR_PERIODS_LIST, {
		fetcher: async url => await fetchApiData<YearPeriod[]>({ url }),
	});

	//
	// B. Define context value

	const contextValue: PeriodsContextState = useMemo(() => ({

		data: {
			raw: periodsData?.data?.filter(period => !agencyId || period.agency_ids.includes(agencyId)) || [],
		},
	}), [periodsData, agencyId]);

	//
	// H. Render components

	return (
		<PeriodsContext.Provider value={contextValue}>
			{children}
		</PeriodsContext.Provider>
	);

	//
};
