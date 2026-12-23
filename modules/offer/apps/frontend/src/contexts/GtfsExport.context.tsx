'use client';

import { GTFS_EXPORT_MODAL_ID } from '@/components/lines/export/GtfsExportModal';
import { useLinesListContext } from '@/components/lines/list/LinesList.context';
import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Extraction, type OfferGtfsV29ExtractionCreate, type OfferGtfsV30ExtractionCreate } from '@tmlmobilidade/go-types-extractions';
import { type LinesMode } from '@tmlmobilidade/go-types-offer';
import { type OperationalDateInt, OperationalDateIntSchema } from '@tmlmobilidade/go-types-shared';
import { fetchApiData, openExtractionsListModal, useExtractionsListData, useForm } from '@tmlmobilidade/ui';
import { closeModal, type UseFormReturnType, useToast } from '@tmlmobilidade/ui';
import { createContext, type PropsWithChildren, useCallback, useContext, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

/* * */

export type GtfsExportVersion = 'offer-gtfs-v29' | 'offer-gtfs-v30';

export interface GtfsExportFormValues {
	agency_ids: string[]
	clip_end_date: null | OperationalDateInt
	clip_start_date: null | OperationalDateInt
	feed_end_date: null | OperationalDateInt
	feed_start_date: null | OperationalDateInt
	lines_exclude: string[]
	lines_include: string[]
	lines_mode: LinesMode
	numeric_calendar_codes: boolean
	stop_sequence_start: number
	stops_export_all: boolean
	version: GtfsExportVersion
}

interface GtfsExportModalContextState {
	actions: {
		exportGtfs: () => void
		setAgencyIds: (value: string[]) => void
		setLinesMode: (value: LinesMode) => void
	}
	data: {
		form: UseFormReturnType<GtfsExportFormValues>
	}
	flags: {
		canSave: boolean
		loading: boolean
	}
}

/* * */

const GtfsExportModalContext = createContext<GtfsExportModalContextState | undefined>(undefined);

export const useGtfsExportModalContext = () => {
	const context = useContext(GtfsExportModalContext);
	if (!context) {
		throw new Error('useGtfsExportModalContext must be used within a GtfsExportModalContextProvider');
	}
	return context;
};

/* * */

const AGENCY_DEFAULT_VALUES_BY_CODE: Record<string, { clip_end: OperationalDateInt, clip_start: OperationalDateInt, feed_end: OperationalDateInt, feed_start: OperationalDateInt, numeric_calendar_codes?: boolean }> = {
	41: { clip_end: 20261231 as OperationalDateInt, clip_start: 20260101 as OperationalDateInt, feed_end: 20261231 as OperationalDateInt, feed_start: 20260501 as OperationalDateInt },
	42: { clip_end: 20261231 as OperationalDateInt, clip_start: 20260101 as OperationalDateInt, feed_end: 20261231 as OperationalDateInt, feed_start: 20260501 as OperationalDateInt },
	43: { clip_end: 20260630 as OperationalDateInt, clip_start: 20250701 as OperationalDateInt, feed_end: 20260630 as OperationalDateInt, feed_start: 20260501 as OperationalDateInt },
	44: { clip_end: 20270430 as OperationalDateInt, clip_start: 20260501 as OperationalDateInt, feed_end: 20270430 as OperationalDateInt, feed_start: 20260501 as OperationalDateInt, numeric_calendar_codes: true },
};

export const GtfsExportModalContextProvider = ({ children }: PropsWithChildren) => {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const { mutate } = useExtractionsListData();
	const linesListContext = useLinesListContext();
	const form = useForm<GtfsExportFormValues>({
		initialValues: {
			agency_ids: [],
			clip_end_date: null,
			clip_start_date: null,
			feed_end_date: null,
			feed_start_date: null,
			lines_exclude: [],
			lines_include: [],
			lines_mode: 'all',
			numeric_calendar_codes: false,
			stop_sequence_start: 1,
			stops_export_all: true,
			version: 'offer-gtfs-v29',
		},
		mode: 'controlled',
	});

	const [loading, setLoading] = useState(false);

	const setAgencyIds = useCallback((value: string[]) => {
		if (value.length === 1) {
			const selectedAgency = linesListContext.data.agencies.find(agency => agency._id === value[0]);
			const defaults = selectedAgency ? AGENCY_DEFAULT_VALUES_BY_CODE[selectedAgency.code] : undefined;
			if (defaults) {
				form.setValues({
					agency_ids: value,
					clip_end_date: defaults.clip_end,
					clip_start_date: defaults.clip_start,
					feed_end_date: defaults.feed_end,
					feed_start_date: defaults.feed_start,
					numeric_calendar_codes: defaults?.numeric_calendar_codes || false,
				});
				return;
			}
		}
		form.setValues({
			agency_ids: value,
			clip_end_date: null,
			clip_start_date: null,
			feed_end_date: null,
			feed_start_date: null,
			numeric_calendar_codes: false,
		});
	}, [linesListContext.data.agencies, form]);

	const setLinesMode = useCallback((value: LinesMode) => {
		form.setValues({
			lines_mode: value,
			...(value !== 'exclude' ? { lines_exclude: [] } : {}),
			...(value !== 'include' ? { lines_include: [] } : {}),
		});
	}, [form]);

	//
	// B. Derived state

	const { agency_ids, clip_end_date, clip_start_date, feed_end_date, feed_start_date } = form.values;
	const canSave = agency_ids.length > 0 && !!clip_start_date && !!clip_end_date && !!feed_start_date && !!feed_end_date;

	//
	// C. Handle actions

	const exportGtfs = useCallback(async () => {
		const values = form.getValues();
		if (!values.clip_start_date || !values.clip_end_date || !values.feed_start_date || !values.feed_end_date) return;

		const extractionProperties = {
			agency_ids: values.agency_ids,
			calendars_clip_end_date: OperationalDateIntSchema.parse(values.clip_end_date),
			calendars_clip_start_date: OperationalDateIntSchema.parse(values.clip_start_date),
			feed_end_date: OperationalDateIntSchema.parse(values.feed_end_date),
			feed_start_date: OperationalDateIntSchema.parse(values.feed_start_date),
			lines_exclude: values.lines_exclude,
			lines_include: values.lines_include,
			lines_mode: values.lines_mode,
			numeric_calendar_codes: values.version === 'offer-gtfs-v29' ? values.numeric_calendar_codes : false,
			stop_sequence_start: values.stop_sequence_start,
			stops_export_all: values.stops_export_all,
		};

		const createFileExportDto: OfferGtfsV29ExtractionCreate | OfferGtfsV30ExtractionCreate = values.version === 'offer-gtfs-v30'
			? {
				properties: extractionProperties,
				send_email_notification: false,
				version: 'offer-gtfs-v30',
			}
			: {
				properties: extractionProperties,
				send_email_notification: false,
				version: 'offer-gtfs-v29',
			};

		try {
			setLoading(true);
			const fileExport = await fetchApiData<Extraction[], OfferGtfsV29ExtractionCreate | OfferGtfsV30ExtractionCreate>({
				body: createFileExportDto,
				method: 'POST',
				url: API_REGISTRY.core.EXTRACTIONS_CREATE,
			});
			if (fileExport.error || !fileExport.data) {
				throw new Error(fileExport.error ?? t('lines:export.GtfsExportModalContextProvider.export_failed'));
			}
			mutate(fileExport);
			useToast.success({ message: t('lines:export.GtfsExportModalContextProvider.export_started'), title: t('lines:export.GtfsExportModalContextProvider.success') });
			closeModal(GTFS_EXPORT_MODAL_ID);
			openExtractionsListModal();
		} catch (error) {
			useToast.error({ message: error instanceof Error ? error.message : t('lines:export.GtfsExportModalContextProvider.export_failed'), title: t('lines:export.GtfsExportModalContextProvider.error') });
		} finally {
			setLoading(false);
		}
	}, [form, mutate, t]);

	//
	// D. Define context value

	const contextValue: GtfsExportModalContextState = useMemo(() => ({
		actions: {
			exportGtfs,
			setAgencyIds,
			setLinesMode,
		},
		data: {
			form,
		},
		flags: {
			canSave,
			loading,
		},
	}), [exportGtfs, setAgencyIds, setLinesMode, canSave, loading, form]);

	//
	// E. Render components

	return (
		<GtfsExportModalContext.Provider value={contextValue}>
			{children}
		</GtfsExportModalContext.Provider>
	);

	//
};
