'use client';

import { useVehiclesListFilterAgency } from '@/components/vehicles/list/filters/VehiclesListFilterAgency/use-vehicles-list-filter-agency';
import { useVehiclesListFilterSearch } from '@/components/vehicles/list/filters/VehiclesListFilterSearch/use-vehicles-list-filter-search';
import { useAgenciesData } from '@tmlmobilidade/ui';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

/* * */

export interface VehiclesListExportSummaryFilter {
	label: string
	value: string
}

export interface VehiclesListExportContextState {
	filters: VehiclesListExportSummaryFilter[]
	flags: {
		canSave: boolean
		error: Error | undefined
		loading: boolean
	}
}

/* * */

const VehiclesListExportContext = createContext<undefined | VehiclesListExportContextState>(undefined);

export function useVehiclesListExportContext() {
	const context = useContext(VehiclesListExportContext);
	if (!context) {
		throw new Error('useVehiclesListExportContext must be used within a VehiclesListExportContextProvider');
	}
	return context;
}

/* * */

export function VehiclesListExportContextProvider({ children }: PropsWithChildren) {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	const filterAgency = useVehiclesListFilterAgency();
	const filterSearch = useVehiclesListFilterSearch();

	const { options: agencyOptions } = useAgenciesData();

	//
	// B. Transform data

	const activeFilters = useMemo(() => {
		const filters: VehiclesListExportSummaryFilter[] = [];
		const searchValue = filterSearch.value.trim();

		if (searchValue.length > 0) {
			filters.push({ label: t('default:vehicles.list.VehiclesListExport.filters.search'), value: searchValue });
		}

		if (filterAgency.isActive && filterAgency.value.length > 0) {
			filters.push({
				label: t('default:vehicles.list.VehiclesListExport.filters.agency'),
				value: agencyOptions.filter(option => filterAgency.value.includes(option.value)).map(option => option.label).join(', '),
			});
		}

		return filters;
	}, [agencyOptions, filterAgency.isActive, filterAgency.value, filterSearch.value, t]);

	//
	// C. Handle actions

	//
	// D. Define context value

	const contextValue: VehiclesListExportContextState = useMemo(() => ({
		filters: activeFilters,
		flags: {
			canSave: true,
			error: undefined,
			loading: false,
		},
	}), [activeFilters]);

	//
	// E. Render components

	return (
		<VehiclesListExportContext.Provider value={contextValue}>
			{children}
		</VehiclesListExportContext.Provider>
	);
}
