'use client';

import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { useMemo } from 'react';

/* * */

interface UsePostersDefaultStartDateReturnType {
	start_date: OperationalDateInt
}

/* * */

export function usePostersDefaultStartDate(): UsePostersDefaultStartDateReturnType {
	//

	//
	// School Period

	const defaultStartDate: OperationalDateInt = useMemo(() => {
		// Get the first day of next month
		const firstOfTheMonth = Dates.now('local')
			.plus({ months: 1 })
			.startOf('month');
		return firstOfTheMonth.operational_date_int;
	}, []);

	//
	// Return dates

	return useMemo((): UsePostersDefaultStartDateReturnType => ({
		start_date: defaultStartDate,
	}), [defaultStartDate]);
}
