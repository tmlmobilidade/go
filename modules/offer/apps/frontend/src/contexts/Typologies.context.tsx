'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Typology } from '@tmlmobilidade/go-types-offer';
import { type ApiResponse } from '@tmlmobilidade/go-types-shared';
import { fetchApiData } from '@tmlmobilidade/ui';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';
import useSWR from 'swr';

/* * */

interface TypologiesContextState {
	data: {
		raw: Typology[]
	}
}

/* * */

const TypologiesContext = createContext<TypologiesContextState | undefined>(undefined);

export function useTypologiesContext() {
	const context = useContext(TypologiesContext);
	if (!context) {
		throw new Error('useTypologiesContext must be used within a TypologiesContextProvider');
	}
	return context;
}

/* * */

export const TypologiesContextProvider = ({ agencyId, children }: PropsWithChildren<{ agencyId?: string }>) => {
	//

	//
	// A. Fetch data

	const { data: typologiesData } = useSWR<ApiResponse<Typology[]>>(API_REGISTRY.offer.TYPOLOGIES_LIST, {
		fetcher: async url => await fetchApiData<Typology[]>({ url }),
	});

	//
	// B. Define context value

	const contextValue: TypologiesContextState = useMemo(() => ({

		data: {
			raw: typologiesData?.data?.filter(typology => !agencyId || typology.agency_ids.includes(agencyId)) || [],
		},
	}), [typologiesData, agencyId]);

	//
	// H. Render components

	return (
		<TypologiesContext.Provider value={contextValue}>
			{children}
		</TypologiesContext.Provider>
	);

	//
};
