'use client';

import { DateInput as MantineDateInput, type DateInputProps as MantineDateInputProps } from '@mantine/dates';
import { IconCalendar } from '@tabler/icons-react';
import { CalendarDateSchema, type OperationalDateInt, OperationalDateIntSchema, toCalendarDate } from '@tmlmobilidade/go-types-shared';

/* * */

export interface DateInputProps extends Omit<
	MantineDateInputProps,
	| 'defaultValue'
	| 'onChange'
	| 'size'
	| 'type'
	| 'value'
	| 'withTime'
> {

	/** Initial date for an uncontrolled input. */
	defaultValue?: null | OperationalDateInt

	/** Called with the selected operational date, or null when cleared. */
	onChange?: (value: null | OperationalDateInt) => void

	/** Selected date for a controlled input. Use null for an empty selection. */
	value?: null | OperationalDateInt

}

/* * */

const DEFAULT_FORMAT = 'DD/MM/YYYY';

function parseDisplayDate(input: string) {
	const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(input.trim());
	if (!match) return null;

	const [, day, month, year] = match;
	const result = CalendarDateSchema.safeParse(`${year}-${month}-${day}`);
	return result.success ? result.data : null;
}

function toMantineDate(value: null | OperationalDateInt | undefined) {
	if (value === undefined) return undefined;
	if (value === null) return null;
	return toCalendarDate(value);
}

/* * */

export function DateInput({ dateParser, defaultValue, leftSection = <IconCalendar size={20} />, onChange, value, valueFormat = DEFAULT_FORMAT, ...props }: DateInputProps) {
	//

	//
	// A. Handle actions

	const handleChange = (date: null | string) => {
		if (!onChange) return;
		if (date === null) return onChange(null);

		const result = OperationalDateIntSchema.safeParse(date);
		if (!result.success) return;
		onChange(result.data);
	};

	//
	// B. Render components

	return (
		<MantineDateInput
			{...props}
			dateParser={dateParser ?? (valueFormat === DEFAULT_FORMAT ? parseDisplayDate : undefined)}
			defaultValue={toMantineDate(defaultValue)}
			leftSection={leftSection}
			onChange={handleChange}
			value={toMantineDate(value)}
			valueFormat={valueFormat}
		/>
	);
}
