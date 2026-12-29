'use client';

import { DateInput as MantineDateInput, type DateInputProps as MantineDateInputProps } from '@mantine/dates';
import { IconCalendar } from '@tabler/icons-react';
import { type OperationalDateInt, toCalendarDate } from '@tmlmobilidade/go-types-shared';
import { useTranslation } from 'react-i18next';

import { parseOperationalDate } from '../shared/date-parser';
import { useDateParser } from '../shared/use-date-parser';

/* * */

export interface DateInputProps extends Omit<
	MantineDateInputProps,
	| 'dateParser'
	| 'defaultValue'
	| 'onChange'
	| 'size'
	| 'type'
	| 'value'
	| 'valueFormat'
	| 'withTime'
> {

	/**
	 * Called with the selected operational date, or null when cleared.
	 */
	onChange?: (value: null | OperationalDateInt) => void

	/**
	 * Selected date for a controlled input. Use null for an empty selection.
	 */
	value: null | OperationalDateInt

}

/**
 * Date input component for selecting
 * a single operational date.
 */
export function DateInput({ leftSection = <IconCalendar size={20} />, onChange, value, ...props }: DateInputProps) {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('ui-components');

	const parser = useDateParser(props.locale);

	//
	// B. Handle actions

	const handleChange = (date: null | string) => {
		if (!onChange) return;
		if (date === null) return onChange(null);

		const parsed = parseOperationalDate(date);
		if (parsed !== null) onChange(parsed);
	};

	//
	// C. Render components

	return (
		<MantineDateInput
			leftSection={leftSection}
			placeholder={t('dates.DateInput.placeholder')}
			{...props}
			dateParser={parser.parse}
			onChange={handleChange}
			value={value == null ? null : toCalendarDate(value)}
			valueFormat={parser.format}
		/>
	);
}
