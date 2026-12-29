'use client';

import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { useMemo } from 'react';

/* * */

interface useDefaultTemplateDatesReturnType {
	esc_dom: null | OperationalDateInt
	esc_du: null | OperationalDateInt
	esc_sab: null | OperationalDateInt
	fer_dom: null | OperationalDateInt
	fer_du: null | OperationalDateInt
	fer_sab: null | OperationalDateInt
	ver_dom: null | OperationalDateInt
	ver_du: null | OperationalDateInt
	ver_sab: null | OperationalDateInt
}

/* * */

export function useDefaultTemplateDates(): useDefaultTemplateDatesReturnType {
	//

	const todaysDate = useMemo(() => {
		// Set today's date and adjust it to noon
		// to avoid timezone and operational date
		// conversion issues.
		const date = new Date();
		date.setHours(12);
		return date;
	}, []);

	//
	// School Period

	const defaultTemplateDateEscDu: OperationalDateInt = useMemo(() => {
		// Get the first weekday of March
		todaysDate.setMonth(2);
		const weekday = todaysDate.getDay();
		if (weekday === 6) todaysDate.setDate(3);
		if (weekday === 0) todaysDate.setDate(2);
		return Dates.fromISO(todaysDate.toISOString()).operational_date_int;
	}, [todaysDate]);

	const defaultTemplateDateEscSab: OperationalDateInt = useMemo(() => {
		// Get the first saturday of March
		todaysDate.setMonth(2);
		const weekday = todaysDate.getDay();
		if (weekday !== 6) todaysDate.setDate(6 - weekday + 2);
		return Dates.fromISO(todaysDate.toISOString()).operational_date_int;
	}, [todaysDate]);

	const defaultTemplateDateEscDom: OperationalDateInt = useMemo(() => {
		// Get the first sunday of March
		todaysDate.setMonth(2);
		const weekday = todaysDate.getDay();
		if (weekday !== 0) todaysDate.setDate(7 - weekday);
		return Dates.fromISO(todaysDate.toISOString()).operational_date_int;
	}, [todaysDate]);

	//
	// Holiday Period

	const defaultTemplateDateFerDu: OperationalDateInt = useMemo(() => {
		// Get the first weekday after 21 December
		todaysDate.setMonth(11);
		todaysDate.setDate(21);
		const weekday = todaysDate.getDay();
		if (weekday === 6) todaysDate.setDate(22);
		if (weekday === 0) todaysDate.setDate(21);
		return Dates.fromISO(todaysDate.toISOString()).operational_date_int;
	}, [todaysDate]);

	const defaultTemplateDateFerSab: OperationalDateInt = useMemo(() => {
		// Get the first saturday after 21 December
		todaysDate.setMonth(11);
		todaysDate.setDate(21);
		const weekday = todaysDate.getDay();
		if (weekday !== 6) todaysDate.setDate(6 - weekday + 21);
		return Dates.fromISO(todaysDate.toISOString()).operational_date_int;
	}, [todaysDate]);

	const defaultTemplateDateFerDom: OperationalDateInt = useMemo(() => {
		// Get the first sunday after 21 December
		todaysDate.setMonth(11);
		todaysDate.setDate(21);
		const weekday = todaysDate.getDay();
		if (weekday !== 0) todaysDate.setDate(7 - weekday + 21);
		return Dates.fromISO(todaysDate.toISOString()).operational_date_int;
	}, [todaysDate]);

	//
	// Summer Period

	const defaultTemplateDateVerDu: OperationalDateInt = useMemo(() => {
		// Get the first weekday of March
		todaysDate.setMonth(2);
		const weekday = todaysDate.getDay();
		if (weekday === 6) todaysDate.setDate(3);
		if (weekday === 0) todaysDate.setDate(2);
		return Dates.fromISO(todaysDate.toISOString()).operational_date_int;
	}, [todaysDate]);

	const defaultTemplateDateVerSab: OperationalDateInt = useMemo(() => {
		// Get the first saturday of March
		todaysDate.setMonth(2);
		const weekday = todaysDate.getDay();
		if (weekday !== 6) todaysDate.setDate(6 - weekday + 2);
		return Dates.fromISO(todaysDate.toISOString()).operational_date_int;
	}, [todaysDate]);

	const defaultTemplateDateVerDom: OperationalDateInt = useMemo(() => {
		// Get the first sunday of March
		todaysDate.setMonth(2);
		const weekday = todaysDate.getDay();
		if (weekday !== 0) todaysDate.setDate(7 - weekday);
		return Dates.fromISO(todaysDate.toISOString()).operational_date_int;
	}, [todaysDate]);

	//
	// Return dates

	return useMemo((): useDefaultTemplateDatesReturnType => ({
		esc_dom: defaultTemplateDateEscDom,
		esc_du: defaultTemplateDateEscDu,
		esc_sab: defaultTemplateDateEscSab,
		fer_dom: defaultTemplateDateFerDom,
		fer_du: defaultTemplateDateFerDu,
		fer_sab: defaultTemplateDateFerSab,
		ver_dom: defaultTemplateDateVerDom,
		ver_du: defaultTemplateDateVerDu,
		ver_sab: defaultTemplateDateVerSab,
	}), [defaultTemplateDateEscDom, defaultTemplateDateEscDu, defaultTemplateDateEscSab, defaultTemplateDateFerDom, defaultTemplateDateFerDu, defaultTemplateDateFerSab, defaultTemplateDateVerDom, defaultTemplateDateVerDu, defaultTemplateDateVerSab]);
}
