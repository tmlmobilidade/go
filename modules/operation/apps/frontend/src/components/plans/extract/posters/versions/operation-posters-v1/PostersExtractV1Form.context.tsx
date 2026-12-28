'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Extraction, type OperationPostersV1ExtractionCreate, type OperationPostersV1ExtractionProperties, OperationPostersV1ExtractionPropertiesSchema, OperationPostersV1ExtractionVersionValue } from '@tmlmobilidade/go-types-extractions';
import { hasPermission } from '@tmlmobilidade/go-types-permissions';
import { fetchApiData, openExtractionsListModal, type StandardFormContextValue, useExtractionsListData, useHandleAction, useMePermissions, useStandardForm, useStandardFormCapabilities, useStandardFormWatch } from '@tmlmobilidade/ui';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';

import { useRidesListFilterAgency } from '../../../list/filters/RidesListFilterAgency/use-rides-list-filter-agency';
import { useRidesListFilterDateRange } from '../../../list/filters/RidesListFilterDateRange/use-rides-list-filter-date-range';
import { closePostersExtractModal } from '../../PostersExtract.modal';

/* * */

const PostersExtractV1FormContext = createContext<StandardFormContextValue<OperationPostersV1ExtractionProperties> | undefined>(undefined);

export function usePostersExtractV1FormContext() {
	const context = useContext(PostersExtractV1FormContext);
	if (!context) throw new Error('usePostersExtractV1FormContext must be used within a PostersExtractV1FormContextProvider');
	return context;
}

/* * */

export function PostersExtractV1FormContextProvider({ children }: PropsWithChildren) {
	//

	//
	// A. Setup variables

	const { data: mePermissions } = useMePermissions();

	const { mutate } = useExtractionsListData();

	const filterAgency = useRidesListFilterAgency();
	const filterDateRange = useRidesListFilterDateRange();

	//
	// B. Setup form

	const initialProperties = useMemo((): null | OperationPostersV1ExtractionProperties => {
		if (!filterDateRange.value_start || !filterDateRange.value_end) return null;
		return {
			agency_ids: filterAgency.value,
			start_time_scheduled_end: filterDateRange.value_end,
			start_time_scheduled_start: filterDateRange.value_start,
		};
	}, [filterAgency.value, filterDateRange.value_end, filterDateRange.value_start]);

	const { form, isDirty, isValid, unblock } = useStandardForm<OperationPostersV1ExtractionProperties, typeof OperationPostersV1ExtractionPropertiesSchema>({
		apiData: initialProperties,
		schema: OperationPostersV1ExtractionPropertiesSchema,
	});

	const agencyIdsValue = useStandardFormWatch({ control: form.control, name: 'agency_ids' });

	//
	// C. Handle actions

	const { action: handleExtract, isLoading: isExtracting } = useHandleAction({
		fetchFn: async () => await fetchApiData<Extraction[], OperationPostersV1ExtractionCreate>({
			body: {
				properties: form.getValues(),
				send_email_notification: false,
				version: OperationPostersV1ExtractionVersionValue,
			},
			method: 'POST',
			url: API_REGISTRY.core.EXTRACTIONS_CREATE,
		}),
		onSuccess: (response) => {
			mutate(response);
			unblock();
			closePostersExtractModal();
			openExtractionsListModal();
		},
	});

	//
	// D. Setup flags

	const hasExtractPermission = useMemo(() => {
		return hasPermission(mePermissions, { action: 'analysis_read', scope: 'rides' });
	}, [mePermissions]);

	const { createEnabled, editEnabled } = useStandardFormCapabilities({
		create: {
			hasPermission: hasExtractPermission,
			isCreating: isExtracting,
		},
		form: {
			isDirty,
			// The extraction query matches rides with has(agency_ids, agency_id),
			// so an empty selection would always produce an empty file.
			isValid: isValid && !!agencyIdsValue?.length,
		},
	});

	//
	// E. Return context value

	const stateValue: StandardFormContextValue<OperationPostersV1ExtractionProperties> = useMemo(() => ({
		actions: {
			create: handleExtract,
		},
		capabilities: {
			createEnabled,
			editEnabled,
		},
		form,
		isDirty,
		isValid,
		status: {
			isCreating: isExtracting,
		},
		unblock,
	}), [createEnabled, editEnabled, form, handleExtract, isExtracting, isDirty, isValid, unblock]);

	return (
		<PostersExtractV1FormContext.Provider value={stateValue}>
			{children}
		</PostersExtractV1FormContext.Provider>
	);
}
