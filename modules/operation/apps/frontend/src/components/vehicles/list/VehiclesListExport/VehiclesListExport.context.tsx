'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Extraction, type OperationVehiclesV1ExtractionCreate, type OperationVehiclesV1ExtractionProperties, OperationVehiclesV1ExtractionVersionValue } from '@tmlmobilidade/go-types-extractions';
import { fetchApiData, openExtractionsListModal, type SelectDataItem, useExtractionsListData, useHandleAction } from '@tmlmobilidade/ui';
import { createContext, type PropsWithChildren, useContext, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useVehiclesListFilterAgency } from '../filters/VehiclesListFilterAgency/use-vehicles-list-filter-agency';
import { useVehiclesListDataForAgencies } from '../use-vehicles-list-data';
import { closeVehiclesListExportModal } from './VehiclesListExport.modal';

/* * */

interface VehiclesListExportContextState {
	actions: {
		exportVehicles: () => Promise<void>
		setAgencyIds: (agencyIds: string[]) => void
	}
	data: {
		agencyOptions: SelectDataItem[]
		properties: OperationVehiclesV1ExtractionProperties
	}
	flags: {
		canExport: boolean
		error: null | string
		isCounting: boolean
		isLoading: boolean
	}
}

/* * */

const VehiclesListExportContext = createContext<undefined | VehiclesListExportContextState>(undefined);

export function useVehiclesListExportContext() {
	const context = useContext(VehiclesListExportContext);
	if (!context) throw new Error('useVehiclesListExportContext must be used within VehiclesListExportContextProvider');
	return context;
}

/* * */

export function VehiclesListExportContextProvider({ children }: PropsWithChildren) {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('vehicles', { keyPrefix: 'list.VehiclesListExport' });
	const { mutate } = useExtractionsListData();
	const filterAgency = useVehiclesListFilterAgency();
	const [selectedAgencyIds, setAgencyIds] = useState(filterAgency.value);

	//
	// B. Apply the modal's agency selection and the other active list filters

	const agencyIds = useMemo(() => filterAgency.options
		.filter(option => selectedAgencyIds.includes(option.value))
		.map(option => option.value), [filterAgency.options, selectedAgencyIds]);

	const vehicles = useVehiclesListDataForAgencies(agencyIds);
	const properties = useMemo((): OperationVehiclesV1ExtractionProperties => ({
		agency_ids: agencyIds,
		vehicle_codes: vehicles.data?.map(vehicle => vehicle._id) ?? [],
	}), [agencyIds, vehicles.data]);

	//
	// C. Queue the vehicles included in the preview

	const { action: exportVehicles, isError, isLoading } = useHandleAction<Extraction[]>({
		fetchFn: () => fetchApiData<Extraction[], OperationVehiclesV1ExtractionCreate>({
			body: {
				properties,
				send_email_notification: false,
				version: OperationVehiclesV1ExtractionVersionValue,
			},
			method: 'POST',
			url: API_REGISTRY.core.EXTRACTIONS_CREATE,
		}),
		labels: {
			error_title: t('toast.error.title'),
			success_message: t('toast.success.message'),
			success_title: t('toast.success.title'),
		},
		onSuccess: (response) => {
			mutate(response);
			closeVehiclesListExportModal();
			openExtractionsListModal();
		},
	});

	//
	// D. Provide the export selection and submission state

	const canExport = agencyIds.length > 0 && properties.vehicle_codes.length > 0 && !vehicles.error && !vehicles.isLoading && !isLoading;
	const contextValue = useMemo((): VehiclesListExportContextState => ({
		actions: {
			exportVehicles: async () => {
				if (canExport) await exportVehicles();
			},
			setAgencyIds,
		},
		data: { agencyOptions: filterAgency.options, properties },
		flags: {
			canExport,
			error: vehicles.error ?? isError?.message ?? null,
			isCounting: vehicles.isLoading,
			isLoading,
		},
	}), [canExport, exportVehicles, filterAgency.options, isError, isLoading, properties, vehicles.error, vehicles.isLoading]);

	return (
		<VehiclesListExportContext.Provider value={contextValue}>
			{children}
		</VehiclesListExportContext.Provider>
	);
}
