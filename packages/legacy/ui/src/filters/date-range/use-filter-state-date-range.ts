'use client';

import { type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { parseAsInteger, useQueryState } from 'nuqs';
import { useEffect, useMemo } from 'react';

/* * */

export interface UseFilterStateDateRangeReturnType {

	/**
	 * Indicates if the filter is currently active.
	 */
	isActive: boolean

	/**
	 * Function to set the end value of the filter.
	 * @param value The new end value for the filter.
	 */
	setEnd: (value: null | UnixMilliseconds) => void

	/**
	 * Function to set the start value of the filter.
	 * @param value The new start value for the filter.
	 */
	setStart: (value: null | UnixMilliseconds) => void

	/**
	 * The current end value of the filter.
	 */
	value_end: null | UnixMilliseconds

	/**
	 * The current start value of the filter.
	 */
	value_start: null | UnixMilliseconds

}

function toSecondsPrecision(value?: null | UnixMilliseconds) {
	if (value == null) return null;
	return Dates.fromUnixMilliseconds(value).set({ millisecond: 0 }).unix_milliseconds;
}

export function useFilterStateDateRange(key: string, defaultStart?: null | UnixMilliseconds, defaultEnd?: null | UnixMilliseconds): UseFilterStateDateRangeReturnType {
	//

	//
	// A. Setup variables

	const defaultStartValue = useMemo(() => toSecondsPrecision(defaultStart), [defaultStart]);
	const defaultEndValue = useMemo(() => toSecondsPrecision(defaultEnd), [defaultEnd]);

	const [urlValueStart, setUrlValueStart] = useQueryState(`${key}-start`, defaultStartValue === null ? parseAsInteger : parseAsInteger.withDefault(defaultStartValue));
	const [urlValueEnd, setUrlValueEnd] = useQueryState(`${key}-end`, defaultEndValue === null ? parseAsInteger : parseAsInteger.withDefault(defaultEndValue));

	//
	// B. Transform data

	const effectiveValueStart = useMemo(() => {
		if (urlValueStart === null) return null;
		return urlValueStart as UnixMilliseconds;
	}, [urlValueStart]);

	const effectiveValueEnd = useMemo(() => {
		if (urlValueEnd === null) return null;
		return urlValueEnd as UnixMilliseconds;
	}, [urlValueEnd]);

	const isActive = useMemo(() => {
		// The filter is active only if the start or end values
		// are set and are different from the default values.
		const isActiveStart = urlValueStart !== null && urlValueStart !== defaultStartValue;
		const isActiveEnd = urlValueEnd !== null && urlValueEnd !== defaultEndValue;
		return isActiveStart || isActiveEnd;
	}, [urlValueStart, defaultStartValue, urlValueEnd, defaultEndValue]);

	//
	// C. Handle actions

	useEffect(() => {
		// Clear URL values if the filter is not active
		if (isActive) return;
		setUrlValueStart(null);
		setUrlValueEnd(null);
	}, [isActive, setUrlValueStart, setUrlValueEnd]);

	//
	// D. Return data

	return useMemo(() => ({
		isActive,
		setEnd: setUrlValueEnd,
		setStart: setUrlValueStart,
		value_end: effectiveValueEnd,
		value_start: effectiveValueStart,
	}), [isActive, setUrlValueEnd, setUrlValueStart, effectiveValueEnd, effectiveValueStart]);
}
