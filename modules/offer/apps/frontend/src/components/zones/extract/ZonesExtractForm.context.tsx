'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Extraction, type OfferZonesV1ExtractionCreate, OfferZonesV1ExtractionCreateSchema, OfferZonesV1ExtractionVersionValue } from '@tmlmobilidade/go-types-extractions';
import { filterPermissionResourceValues, hasPermission, PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { fetchApiData, openExtractionsListModal, type StandardFormContextValue, useExtractionsListData, useHandleAction, useMePermissions, useStandardForm, useStandardFormCapabilities, useStandardFormWatch } from '@tmlmobilidade/ui';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useZonesListFilterAgencies } from '../list/filters/ZonesListFilterAgencies/use-zones-list-filter-agencies';
import { useZonesListFilterSearch } from '../list/filters/ZonesListFilterSearch/use-zones-list-filter-search';
import { closeZonesExtractModal } from './ZonesExtract.modal';

/* * */

const ZonesExtractFormContext = createContext<StandardFormContextValue<OfferZonesV1ExtractionCreate> | undefined>(undefined);

export function useZonesExtractFormContext() {
	const context = useContext(ZonesExtractFormContext);
	if (!context) throw new Error('useZonesExtractFormContext must be used within a ZonesExtractFormContextProvider');
	return context;
}

/* * */

export function ZonesExtractFormContextProvider({ children }: PropsWithChildren) {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const { data: mePermissions } = useMePermissions();
	const { mutate } = useExtractionsListData();

	const filterAgency = useZonesListFilterAgencies();
	const filterSearch = useZonesListFilterSearch();

	//
	// B. Setup form with the active list filters

	const { form, isDirty, isValid, unblock } = useStandardForm<OfferZonesV1ExtractionCreate, typeof OfferZonesV1ExtractionCreateSchema>({
		defaultValues: {
			properties: {
				agency_ids: filterPermissionResourceValues<string>({
					action: PermissionCatalog.all.zones.actions.nav,
					permissions: mePermissions,
					resourceKey: 'agency_ids',
					scope: PermissionCatalog.all.zones.scope,
					values: filterAgency.value,
				}),
				search: filterSearch.value ?? undefined,
			},
			send_email_notification: false,
			version: OfferZonesV1ExtractionVersionValue,
		},
		schema: OfferZonesV1ExtractionCreateSchema,
	});

	const propertiesValue = useStandardFormWatch({ control: form.control, name: 'properties' });

	//
	// C. Handle actions

	const { action: handleExtract, isLoading: isExtracting } = useHandleAction({
		fetchFn: async () => await fetchApiData<Extraction[], OfferZonesV1ExtractionCreate>({
			body: form.getValues(),
			method: 'POST',
			url: API_REGISTRY.core.EXTRACTIONS_CREATE,
		}),
		labels: {
			error_title: t('default:zones.extract.ZonesExtract.action.error_title'),
			success_title: t('default:zones.extract.ZonesExtract.action.success_title'),
		},
		onSuccess: (response) => {
			mutate(response);
			unblock();
			closeZonesExtractModal();
			openExtractionsListModal();
		},
	});

	//
	// D. Setup flags

	const hasExtractPermission = useMemo(() => {
		const hasNavZonesPermission = hasPermission(mePermissions, {
			action: PermissionCatalog.all.zones.actions.nav,
			scope: PermissionCatalog.all.zones.scope,
		});

		if (!hasNavZonesPermission) return false;

		const selectedAgencyIds = propertiesValue?.agency_ids ?? [];

		const permittedAgencyIds = filterPermissionResourceValues<string>({
			action: PermissionCatalog.all.zones.actions.nav,
			permissions: mePermissions,
			resourceKey: 'agency_ids',
			scope: PermissionCatalog.all.zones.scope,
			values: selectedAgencyIds,
		});

		return permittedAgencyIds.length === selectedAgencyIds.length;
	}, [mePermissions, propertiesValue?.agency_ids]);

	const { createEnabled, editEnabled } = useStandardFormCapabilities({
		create: { hasPermission: hasExtractPermission, isCreating: isExtracting },
		form: {
			isDirty,
			// The extraction query matches zones by agency,
			// so an empty selection would always produce an empty file.
			isValid: isValid && !!propertiesValue?.agency_ids?.length,
		},
	});

	//
	// E. Return context value

	const stateValue: StandardFormContextValue<OfferZonesV1ExtractionCreate> = useMemo(() => ({
		actions: {
			create: handleExtract,
		},
		capabilities: { createEnabled, editEnabled },
		form,
		isDirty,
		isValid,
		status: { isCreating: isExtracting },
		unblock,
	}), [createEnabled, editEnabled, form, handleExtract, isDirty, isExtracting, isValid, unblock]);

	return (
		<ZonesExtractFormContext.Provider value={stateValue}>
			{children}
		</ZonesExtractFormContext.Provider>
	);
}
