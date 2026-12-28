'use client';

import { usePlansAgenciesData } from '@/components/plans/shared/use-plans-agencies-data';
import { usePlansExtractListData } from '@/components/plans/shared/use-plans-extract-list-data';
import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type PlansListItem } from '@tmlmobilidade/go-operation-pckg-types';
import { type Extraction, type OperationPostersV1ExtractionCreate, type OperationPostersV1ExtractionProperties } from '@tmlmobilidade/go-types-extractions';
import { filterPermissionResourceValues, PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';
import { fetchApiData, openExtractionsListModal, type SelectDataItem, useForm, type UseFormReturnType, useMePermissions, useToast } from '@tmlmobilidade/ui';
import { createContext, type PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { closePlanPostersExtractModal } from './PlanPostersExtract.modal';

/* * */

interface PlanPostersExtractFormContextState {
	actions: {
		exportPosters: () => Promise<void>
		setAgencyIds: (value: string[]) => void
		setCalendarDates: (value: OperationPostersV1ExtractionProperties['calendar_dates']) => void
		setCanvasProfile: (value: null | OperationPostersV1ExtractionProperties['canvas_profile']) => void
		setContent: (value: OperationPostersV1ExtractionProperties['content']) => void
		setFilterMode: (value: NonNullable<OperationPostersV1ExtractionProperties['filter_mode']>) => void
		setLineIds: (value: string[]) => void
		setPlanId: (agencyId: string, value: null | string) => void
		setStartDate: (value: null | OperationalDateInt) => void
		setStopIds: (value: string[]) => void
	}
	data: {
		agencyIds: string[]
		agencyOptions: SelectDataItem[]
		canvasProfile: OperationPostersV1ExtractionProperties['canvas_profile']
		contentMode: OperationPostersV1ExtractionProperties['content']
		filterMode: NonNullable<OperationPostersV1ExtractionProperties['filter_mode']>
		form: UseFormReturnType<OperationPostersV1ExtractionProperties>
		lineIds: string[]
		planIds: string[]
		plans: PlansListItem[]
		selectedPlans: PlansListItem[]
		startDate: OperationalDateInt
		stopIds: string[]
	}
	flags: {
		canSave: boolean
		has_error: boolean
		is_exporting: boolean
		is_loading: boolean
	}
}

/* * */

const PlanPostersExtractFormContext = createContext<PlanPostersExtractFormContextState | undefined>(undefined);

export function usePlanPostersExtractFormContext() {
	const context = useContext(PlanPostersExtractFormContext);
	if (!context) {
		throw new Error('usePlanPostersExtractFormContext must be used within a PlanPostersExtractFormContextProvider');
	}
	return context;
}

/* * */

export const PlanPostersExtractFormContextProvider = ({ children }: PropsWithChildren) => {
	//

	//
	// A. Setup variables

	const [loading, setLoading] = useState(false);
	const { data: mePermissions, isLoading: permissionsLoading } = useMePermissions();

	const form = useForm<OperationPostersV1ExtractionProperties>({
		initialValues: {
			agency_ids: [],
			calendar_dates: {
				esc_dom: null,
				esc_du: null,
				esc_sab: null,
				fer_dom: null,
				fer_du: null,
				fer_sab: null,
				ver_dom: null,
				ver_du: null,
				ver_sab: null,
			},
			canvas_profile: 'auto',
			content: 'all',
			plan_ids: [],
			start_date: null,
		},
		mode: 'controlled',
	});
	const { setFieldValue, setValues } = form;
	const {
		agency_ids: agencyIds,
		canvas_profile: canvasProfile,
		content: contentMode,
		filter_mode: filterMode = 'include',
		line_ids: lineIds = [],
		plan_ids: planIds,
		start_date: startDate,
		stop_ids: stopIds = [],
	} = form.values;

	//
	// B. Fetch data

	const { ids, isLoading: agenciesLoading, options } = usePlansAgenciesData();
	const permittedAgencyIds = useMemo(() => filterPermissionResourceValues<string>({
		action: PermissionCatalog.all.plans.actions.generate_pdf_posters,
		permissions: mePermissions,
		resourceKey: 'agency_ids',
		scope: PermissionCatalog.all.plans.scope,
		values: ids,
	}), [ids, mePermissions]);
	const agencyOptions = useMemo(() => options.filter(option => permittedAgencyIds.includes(option.value)), [options, permittedAgencyIds]);

	const plansData = usePlansExtractListData(agencyIds);
	const selectedPlans = useMemo(() => plansData.data.filter(plan => planIds.includes(plan._id) && agencyIds.includes(plan.agency_id)), [agencyIds, planIds, plansData.data]);

	//
	// C. Handle selections

	const setStartDate = useCallback((value: null | OperationalDateInt) => {
		setFieldValue('start_date', value);
	}, [setFieldValue]);

	const setAgencyIds = useCallback((value: string[]) => {
		setValues(current => ({
			agency_ids: value,
			line_ids: [],
			plan_ids: current.plan_ids.filter(id => plansData.data.some(plan => plan._id === id && value.includes(plan.agency_id))),
			stop_ids: [],
		}));
	}, [plansData.data, setValues]);

	//

	const setPlanId = useCallback((agencyId: string, value: null | string) => {
		if (!agencyIds.includes(agencyId)) return;
		const selectedPlan = plansData.data.find(plan => plan._id === value && plan.agency_id === agencyId);
		setValues(current => ({
			line_ids: [],
			plan_ids: [
				...current.plan_ids.filter(id => plansData.data.some(plan => plan._id === id && plan.agency_id !== agencyId && agencyIds.includes(plan.agency_id))),
				...(selectedPlan ? [selectedPlan._id] : []),
			],
			stop_ids: [],
		}));
	}, [agencyIds, plansData.data, setValues]);

	//

	const setContent = useCallback((value: OperationPostersV1ExtractionProperties['content']) => {
		setValues({ content: value, filter_mode: value === 'all' ? undefined : 'include', line_ids: [], stop_ids: [] });
	}, [setValues]);

	//

	const setFilterMode = useCallback((value: NonNullable<OperationPostersV1ExtractionProperties['filter_mode']>) => {
		setValues({ filter_mode: value, line_ids: [], stop_ids: [] });
	}, [setValues]);

	const setCalendarDates = useCallback((value: OperationPostersV1ExtractionProperties['calendar_dates']) => {
		setValues({ calendar_dates: value });
	}, [setValues]);

	//

	const setCanvasProfile = useCallback((value: null | OperationPostersV1ExtractionProperties['canvas_profile']) => setFieldValue('canvas_profile', value ?? 'auto'), [setFieldValue]);
	const setLineIds = useCallback((value: string[]) => setFieldValue('line_ids', value), [setFieldValue]);
	const setStopIds = useCallback((value: string[]) => setFieldValue('stop_ids', value), [setFieldValue]);

	//

	useEffect(() => {
		const validAgencyIds = agencyIds.filter(id => agencyOptions.some(option => option.value === id));
		if (agencyOptions.length === 1 && (agencyIds.length !== 1 || agencyIds[0] !== agencyOptions[0].value)) {
			setAgencyIds([agencyOptions[0].value]);
		} else if (validAgencyIds.length !== agencyIds.length) {
			setAgencyIds(validAgencyIds);
		}
	}, [agencyIds, agencyOptions, setAgencyIds]);

	//
	// D. Setup flags

	const hasOnePlanPerAgency = new Set(selectedPlans.map(plan => plan.agency_id)).size === agencyIds.length && planIds.length === agencyIds.length;
	const hasPermittedAgencies = agencyIds.length > 0 && agencyIds.every(id => permittedAgencyIds.includes(id));
	const hasSelectedPlans = hasPermittedAgencies && selectedPlans.length === planIds.length && hasOnePlanPerAgency && selectedPlans.every(plan => !!plan.attachments.operation_gtfs_normalized);
	const hasSelectedStops = contentMode === 'stops' && stopIds.length > 0;
	const hasSelectedLines = contentMode === 'lines' && lineIds.length > 0;
	const hasSelectedContent = contentMode === 'all' || hasSelectedStops || hasSelectedLines;
	const canSave = !plansData.isLoading && !plansData.error && !!startDate && hasSelectedPlans && hasSelectedContent && (contentMode === 'all' || !!canvasProfile);

	//
	// E. Handle extraction

	const exportPosters = useCallback(async () => {
		//

		//
		// A. Setup variables

		if (loading || !canSave) return;

		const values = form.getValues();
		const hasFilter = values.content !== 'all';
		const extractionDto: OperationPostersV1ExtractionCreate = {
			properties: {
				...values,
				canvas_profile: hasFilter ? values.canvas_profile : 'auto',
				filter_mode: hasFilter ? values.filter_mode ?? 'include' : undefined,
				line_ids: values.content === 'lines' ? values.line_ids : undefined,
				stop_ids: values.content === 'stops' ? values.stop_ids : undefined,
			},
			send_email_notification: false,
			version: 'operation-posters-v1',
		};

		//
		// B. Handle extraction

		try {
			setLoading(true);
			const extraction = await fetchApiData<Extraction[], OperationPostersV1ExtractionCreate>({
				body: extractionDto,
				method: 'POST',
				url: API_REGISTRY.core.EXTRACTIONS_CREATE,
			});
			if (extraction.error || !extraction.data) {
				throw new Error(extraction.error ?? 'Erro ao iniciar a exportação dos PDFs');
			}
			useToast.success({ message: 'A exportação dos PDFs foi iniciada', title: 'Sucesso' });
			closePlanPostersExtractModal();
			openExtractionsListModal();
		} catch (error) {
			useToast.error({ message: error instanceof Error ? error.message : 'Erro ao iniciar a exportação dos PDFs', title: 'Erro' });
		} finally {
			setLoading(false);
		}
	}, [canSave, form, loading]);

	//
	// F. Define context value

	const contextValue: PlanPostersExtractFormContextState = useMemo(() => ({
		actions: {
			exportPosters,
			setAgencyIds,
			setCalendarDates,
			setCanvasProfile,
			setContent,
			setFilterMode,
			setLineIds,
			setPlanId,
			setStartDate,
			setStopIds,
		},
		data: {
			agencyIds,
			agencyOptions,
			canvasProfile,
			contentMode,
			filterMode,
			form,
			lineIds,
			planIds,
			plans: plansData.data,
			selectedPlans,
			startDate,
			stopIds,
		},
		flags: { canSave, has_error: !!plansData.error, is_exporting: loading, is_loading: agenciesLoading || permissionsLoading || plansData.isLoading },
	}), [agenciesLoading, agencyIds, agencyOptions, canSave, canvasProfile, contentMode, exportPosters, filterMode, form, lineIds, loading, permissionsLoading, planIds, plansData.data, plansData.error, plansData.isLoading, selectedPlans, setAgencyIds, setCalendarDates, setCanvasProfile, setContent, setFilterMode, setLineIds, setPlanId, setStartDate, setStopIds, startDate, stopIds]);

	//
	// G. Render components

	return (
		<PlanPostersExtractFormContext.Provider value={contextValue}>
			{children}
		</PlanPostersExtractFormContext.Provider>
	);
};
