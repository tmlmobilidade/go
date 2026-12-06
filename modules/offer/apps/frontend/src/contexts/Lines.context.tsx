'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type PopulatedLine } from '@tmlmobilidade/go-offer-pckg-types';
import { fetchApiData } from '@tmlmobilidade/ui';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';
import useSWR from 'swr';

/* * */

interface LinesContextState {
	data: {
		raw: PopulatedLine[]
	}
	flags: {
		error: Error | undefined
		loading: boolean
	}
}

/* * */

const LinesContext = createContext<LinesContextState | undefined>(undefined);

export const useLinesContext = () => {
	const context = useContext(LinesContext);
	if (!context) {
		throw new Error('useLinesContext must be used within an LinesContextProvider');
	}
	return context;
};

/* * */

export const LinesContextProvider = ({ children }: PropsWithChildren) => {
	//

	//
	// A. Fetch data

	const { data: allLinesData, error: allLinesError, isLoading: allLinesLoading } = useSWR(API_REGISTRY.offer.LINES_LIST, {
		fetcher: async (url: string) => await fetchApiData<PopulatedLine[]>({ url }),
	});

	//
	// B. Define context value

	const contextValue: LinesContextState = useMemo(() => ({
		data: {
			raw: [...(allLinesData?.data ?? [])].sort((a, b) => a.code.localeCompare(b.code)),
		},
		flags: {
			error: allLinesError,
			loading: allLinesLoading,
		},
	}), [
		allLinesData,
		allLinesError,
		allLinesLoading,
	]);

	//
	// C. Render components

	return (
		<LinesContext.Provider value={contextValue}>
			{children}
		</LinesContext.Provider>
	);

	//
};
