'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Agency } from '@tmlmobilidade/go-types-core';
import { type ApiResponse } from '@tmlmobilidade/go-types-shared';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';
import useSWR from 'swr';

import { SelectDataItem } from '../../../../ui/components/src/selects/Select';
import { fetchApiData } from '../fetch/fetch-api-data';
import { toAgencySelectItem } from '../filters/list/utils/to-agency-select-item';

/* * */

interface AgenciesContextState {
	data: {
		as_options: SelectDataItem[]
		raw: Agency[]
	}
	flags: {
		error: Error | undefined
		loading: boolean
	}
}

/* * */

const AgenciesContext = createContext<AgenciesContextState | undefined>(undefined);

/**
 * @deprecated use `useAgenciesData` hook instead.
 */
export const useAgenciesContext = () => {
	const context = useContext(AgenciesContext);
	if (!context) {
		throw new Error('useAgenciesContext must be used within an AgenciesContextProvider');
	}
	return context;
};

/* * */

export const AgenciesContextProvider = ({ children }: PropsWithChildren) => {
	//

	//
	// A. Fetch data

	const { data, error, isLoading } = useSWR<ApiResponse<Agency[]>>(API_REGISTRY.core.AGENCIES_LIST, {
		fetcher: async (url: string) => await fetchApiData<Agency[]>({ url }),
	});

	const allAgenciesData = data?.data;

	//
	// B. Transform data

	const asOptionsData: SelectDataItem[] = useMemo(() => {
		if (!allAgenciesData) return [];
		return allAgenciesData
			.map(toAgencySelectItem)
			.sort((a, b) => Number(a.value) - Number(b.value));
	}, [allAgenciesData]);

	//
	// C. Define context value

	const contextValue: AgenciesContextState = useMemo(() => ({
		data: {
			as_options: asOptionsData,
			raw: allAgenciesData ?? [],
		},
		flags: {
			error: error ?? (data?.error ? new Error(data.error) : undefined),
			loading: isLoading,
		},
	}), [
		asOptionsData,
		allAgenciesData,
		data?.error,
		error,
		isLoading,
	]);

	//
	// D. Render components

	return (
		<AgenciesContext.Provider value={contextValue}>
			{children}
		</AgenciesContext.Provider>
	);

	//
};
