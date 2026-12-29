'use client';

import { type DateFormatter, DatePickerInput as MantineDatePickerInput, DatePickerInputProps as MantineDatePickerInputProps } from '@mantine/dates';
import { IconCalendar } from '@tabler/icons-react';
import { type OperationalDateInt, OperationalDateIntSchema, toCalendarDate } from '@tmlmobilidade/go-types-shared';
import { useTranslation } from 'react-i18next';

/* * */

export interface DatePickerInputProps extends Omit<MantineDatePickerInputProps<'multiple'>, 'defaultValue' | 'onChange' | 'size' | 'type' | 'value'> {

	/**
	 * The default value of the input.
	 * Use this field for uncontrolled components.
	 */
	defaultValue?: null | OperationalDateInt[]

	/**
	 * The maximum number of dates that can be displayed.
	 */
	displayLimit?: number

	/**
	 * Left section of the input.
	 * @default <IconCalendar size={20} />
	 */
	leftSection?: React.ReactNode

	/**
	 * Callback fired when the date is changed.
	 * @param operationalDate The selected operational date
	 * or null if the date is invalid or cleared.
	 */
	onChange?: (operationalDate: null | OperationalDateInt[]) => void

	/**
	 * The value of the input.
	 * Use this field for controlled components.
	 */
	value?: null | OperationalDateInt[]

}

/* * */

function toMantineDate(value: null | OperationalDateInt[] | undefined): null | string[] | undefined {
	if (value === undefined) return undefined;
	if (value === null) return null;
	return value.map(toCalendarDate);
}

/* * */

export function DatePickerInputMulti({ defaultValue, leftSection = <IconCalendar size={20} />, onChange, value, ...props }: DatePickerInputProps) {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('ui-components');

	//
	// B. Handle actions

	const handleChange = (mantineValue: string[]) => {
		// Skip if onChange is not provided
		if (!onChange) return;
		// If value is null or undefined,
		// call onChange with null
		if (!mantineValue || !Array.isArray(mantineValue)) {
			onChange(null);
			return;
		}
		// Try to transform the value into a valid operational date
		// If it succeeds, call onChange with the validated date
		// If it fails, call onChange with null
		try {
			const parsedValue = OperationalDateIntSchema.array().parse(mantineValue);
			onChange(parsedValue);
			return;
		} catch (error) {
			console.error('DatePickerInput: Invalid date format', error);
			onChange(null);
			return;
		}
	};

	const formatDisplayValue: DateFormatter = (input) => {
		if (!input.date) return '';
		if (Array.isArray(input.date) && !input.date.length) return '';
		if (Array.isArray(input.date) && input.date.length === 1) return input.date[0].toString();
		if (Array.isArray(input.date)) return t('DatePickerInputMulti.multiple_selected', '', { count: input.date.length });
	};

	//
	// C. Render components

	return (
		<MantineDatePickerInput
			leftSection={leftSection}
			{...props}
			{...(defaultValue !== undefined ? { defaultValue: toMantineDate(defaultValue) } : {})}
			{...(value !== undefined ? { value: toMantineDate(value) } : {})}
			onChange={handleChange}
			type="multiple"
			valueFormatter={(input) => {
				if (!input.date) return '';
				if (Array.isArray(input.date) && !input.date.length) return '';
				if (Array.isArray(input.date) && input.date.length === 1) return input.date[0].toString();
				if (Array.isArray(input.date)) return t('DatePickerInputMulti.multiple_selected', '', { count: input.date.length });
			}}
		/>
	);
}
