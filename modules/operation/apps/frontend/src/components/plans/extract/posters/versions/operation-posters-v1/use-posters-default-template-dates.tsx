'use client';

import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { useMemo } from 'react';

/* * */

interface usePostersDefaultTemplateDatesReturnType {
	esc_dom: OperationalDateInt[]
	esc_du: OperationalDateInt[]
	esc_sab: OperationalDateInt[]
	fer_dom: OperationalDateInt[]
	fer_du: OperationalDateInt[]
	fer_sab: OperationalDateInt[]
	ver_dom: OperationalDateInt[]
	ver_du: OperationalDateInt[]
	ver_sab: OperationalDateInt[]
}

/* * */

export function usePostersDefaultTemplateDates(): usePostersDefaultTemplateDatesReturnType {
	//

	//
	// School Period

	const defaultTemplateDatesEscDu: OperationalDateInt[] = useMemo(() => {
		// Get the first weekday of March
		const monday = Dates.now('local')
			.set({ day: 7, month: 3 })
			.startOf('week')
			.set({ hour: 12 });
		return Array.from({ length: 5 }, (_, days) => monday.plus({ days }).operational_date_int);
	}, []);

	const defaultTemplateDatesEscSab: OperationalDateInt[] = useMemo(() => {
		// Get the first saturday of March
		// Get the first weekday of March
		const monday = Dates.now('local')
			.set({ day: 7, month: 3 })
			.startOf('week')
			.set({ hour: 12 });
		return [monday.plus({ days: 5 }).operational_date_int];
	}, []);

	const defaultTemplateDatesEscDom: OperationalDateInt[] = useMemo(() => {
		// Get the first sunday of March
		// Get the first weekday of March
		const monday = Dates.now('local')
			.set({ day: 7, month: 3 })
			.startOf('week')
			.set({ hour: 12 });
		return [monday.plus({ days: 6 }).operational_date_int];
	}, []);

	//
	// Holiday Period

	const defaultTemplateDatesFerDu: OperationalDateInt[] = useMemo(() => {
		// Get the first weekday after 21 December
		const monday = Dates.now('local')
			.set({ day: 7, month: 12 })
			.startOf('week')
			.set({ hour: 12 });
		return [monday.plus({ days: 2 }).operational_date_int];
	}, []);

	const defaultTemplateDatesFerSab: OperationalDateInt[] = useMemo(() => {
		// Get the first saturday after 21 December
		const monday = Dates.now('local')
			.set({ day: 7, month: 12 })
			.startOf('week')
			.set({ hour: 12 });
		return [monday.plus({ days: 5 }).operational_date_int];
	}, []);

	const defaultTemplateDatesFerDom: OperationalDateInt[] = useMemo(() => {
		// Get the first sunday after 21 December
		const monday = Dates.now('local')
			.set({ day: 7, month: 12 })
			.startOf('week')
			.set({ hour: 12 });
		return [monday.plus({ days: 6 }).operational_date_int];
	}, []);

	//
	// Summer Period

	const defaultTemplateDatesVerDu: OperationalDateInt[] = useMemo(() => {
		// Get the first weekday of July
		const monday = Dates.now('local')
			.set({ day: 7, month: 7 })
			.startOf('week')
			.set({ hour: 12 });
		return Array.from({ length: 5 }, (_, days) => monday.plus({ days }).operational_date_int);
	}, []);

	const defaultTemplateDatesVerSab: OperationalDateInt[] = useMemo(() => {
		// Get the first saturday of July
		const monday = Dates.now('local')
			.set({ day: 7, month: 7 })
			.startOf('week')
			.set({ hour: 12 });
		return [monday.plus({ days: 5 }).operational_date_int];
	}, []);

	const defaultTemplateDatesVerDom: OperationalDateInt[] = useMemo(() => {
		// Get the first sunday of July
		const monday = Dates.now('local')
			.set({ day: 7, month: 7 })
			.startOf('week')
			.set({ hour: 12 });
		return [monday.plus({ days: 6 }).operational_date_int];
	}, []);

	//
	// Return dates

	return useMemo((): usePostersDefaultTemplateDatesReturnType => ({
		esc_dom: defaultTemplateDatesEscDom,
		esc_du: defaultTemplateDatesEscDu,
		esc_sab: defaultTemplateDatesEscSab,
		fer_dom: defaultTemplateDatesFerDom,
		fer_du: defaultTemplateDatesFerDu,
		fer_sab: defaultTemplateDatesFerSab,
		ver_dom: defaultTemplateDatesVerDom,
		ver_du: defaultTemplateDatesVerDu,
		ver_sab: defaultTemplateDatesVerSab,
	}), [defaultTemplateDatesEscDom, defaultTemplateDatesEscDu, defaultTemplateDatesEscSab, defaultTemplateDatesFerDom, defaultTemplateDatesFerDu, defaultTemplateDatesFerSab, defaultTemplateDatesVerDom, defaultTemplateDatesVerDu, defaultTemplateDatesVerSab]);
}
