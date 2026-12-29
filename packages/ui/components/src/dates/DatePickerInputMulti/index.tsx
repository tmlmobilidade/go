'use client';

import { type DateFormatter, getFormattedDate, DatePickerInput as MantineDatePickerInput, type DatePickerInputProps as MantineDatePickerInputProps } from '@mantine/dates';
import { IconCalendar } from '@tabler/icons-react';
import { type OperationalDateInt, OperationalDateIntSchema, toCalendarDate } from '@tmlmobilidade/go-types-shared';
import { useTranslation } from 'react-i18next';

/* * */

export interface DatePickerInputMultiProps extends Omit<
	MantineDatePickerInputProps<'multiple'>,
	| 'defaultValue'
	| 'onChange'
	| 'size'
	| 'type'
	| 'value'
	| 'valueFormatter'
> {

	/**
	 * Maximum number of dates displayed before
	 * replacing the dates with a selection count.
	 * @default 1
	 */
	displayLimit?: number

	/**
	 * Called with the selected operational dates.
	 * Returns an empty array when cleared.
	 */
	onChange?: (value: OperationalDateInt[]) => void

	/**
	 * Selected dates for controlled components.
	 */
	value?: OperationalDateInt[]

}

/* * */

export function DatePickerInputMulti({ displayLimit = 1, leftSection = <IconCalendar size={20} />, onChange, value, valueFormat = 'DD/MM/YYYY', ...props }: DatePickerInputMultiProps) {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('ui-components');

	//
	// B. Handle actions

	const handleChange = (dates: string[]) => {
		if (!onChange) return;
		const result = OperationalDateIntSchema.array().safeParse(dates);
		if (!result.success) return;
		onChange(result.data);
	};

	const formatDisplayValue: DateFormatter = (input) => {
		if (!Array.isArray(input.date) || !input.date.length) return '';
		if (input.date.length <= displayLimit) return getFormattedDate(input);
		return t('dates.DatePickerInputMulti.multiple_selected', { count: input.date.length });
	};

	//
	// C. Render components

	return (
		<MantineDatePickerInput
			{...props}
			leftSection={leftSection}
			onChange={handleChange}
			type="multiple"
			value={value?.map(toCalendarDate)}
			valueFormat={valueFormat}
			valueFormatter={formatDisplayValue}
		/>
	);
}
