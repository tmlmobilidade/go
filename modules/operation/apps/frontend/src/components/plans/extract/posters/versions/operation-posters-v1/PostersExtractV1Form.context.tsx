'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Extraction, type OperationPostersV1ExtractionCreate, type OperationPostersV1ExtractionProperties, OperationPostersV1ExtractionPropertiesSchema, OperationPostersV1ExtractionVersionValue } from '@tmlmobilidade/go-types-extractions';
import { hasPermission } from '@tmlmobilidade/go-types-permissions';
import { fetchApiData, openExtractionsListModal, type StandardFormContextValue, useExtractionsListData, useHandleAction, useMePermissions, useStandardForm, useStandardFormCapabilities, useStandardFormWatch } from '@tmlmobilidade/ui';
import { createContext, type PropsWithChildren, useContext, useMemo } from 'react';

import { closePostersExtractModal } from '../../PostersExtract.modal';
import { usePostersDefaultStartDate } from './use-posters-default-start-date';
import { usePostersDefaultTemplateDates } from './use-posters-default-template-dates';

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

	const defaultStartDate = usePostersDefaultStartDate();
	const defaultTemplateDates = usePostersDefaultTemplateDates();

	//
	// B. Setup form

	const initialProperties = useMemo((): null | OperationPostersV1ExtractionProperties => {
		return {
			canvas_profile: 'auto',
			filters: {
				line_ids: [],
				mode: 'stops',
				stop_ids: [],
			},
			plan_ids: [],
			start_date: defaultStartDate.start_date,
			template_dates: {
				esc_dom: defaultTemplateDates.esc_dom,
				esc_du: defaultTemplateDates.esc_du,
				esc_sab: defaultTemplateDates.esc_sab,
				fer_dom: defaultTemplateDates.fer_dom,
				fer_du: defaultTemplateDates.fer_du,
				fer_sab: defaultTemplateDates.fer_sab,
				ver_dom: defaultTemplateDates.ver_dom,
				ver_du: defaultTemplateDates.ver_du,
				ver_sab: defaultTemplateDates.ver_sab,
			},
		};
	}, [defaultStartDate.start_date, defaultTemplateDates.esc_dom, defaultTemplateDates.esc_du, defaultTemplateDates.esc_sab, defaultTemplateDates.fer_dom, defaultTemplateDates.fer_du, defaultTemplateDates.fer_sab, defaultTemplateDates.ver_dom, defaultTemplateDates.ver_du, defaultTemplateDates.ver_sab]);

	const { form, isDirty, isValid, unblock } = useStandardForm<OperationPostersV1ExtractionProperties, typeof OperationPostersV1ExtractionPropertiesSchema>({
		apiData: initialProperties,
		schema: OperationPostersV1ExtractionPropertiesSchema,
	});

	const planIdsValue = useStandardFormWatch({ control: form.control, name: 'plan_ids' });
	const startDateValue = useStandardFormWatch({ control: form.control, name: 'start_date' });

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
		return hasPermission(mePermissions, { action: 'generate_pdf_posters', scope: 'plans' });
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
			isValid: isValid
				&& !!planIdsValue?.length
				&& !!startDateValue,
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
