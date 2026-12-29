'use client';

import { type DateFormatter, DatePickerInput as MantineDatePickerInput, type DatePickerInputProps as MantineDatePickerInputProps, toDateString } from '@mantine/dates';
import { IconCalendar } from '@tabler/icons-react';
import { type OperationalDateInt, toCalendarDate } from '@tmlmobilidade/go-types-shared';
import { useTranslation } from 'react-i18next';

import { operationalDatesSchema } from '../shared/date-parser';
import { useDateParser } from '../shared/use-date-parser';

/* * */

export interface DatePickerInputMultiProps extends Omit<
	MantineDatePickerInputProps<'multiple'>,
	| 'defaultValue'
	| 'onChange'
	| 'size'
	| 'type'
	| 'value'
	| 'valueFormat'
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
	value: OperationalDateInt[]

}

/**
 * Date picker input component for selecting
 * multiple operational dates.
 */
export function DatePickerInputMulti({ displayLimit = 1, leftSection = <IconCalendar size={20} />, onChange, value, ...props }: DatePickerInputMultiProps) {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('ui-components');

	const parser = useDateParser(props.locale);

	//
	// B. Handle actions

	const handleChange = (dates: string[]) => {
		if (!onChange) return;
		const result = operationalDatesSchema.safeParse(dates);
		if (!result.success) return;
		onChange(result.data);
	};

	const formatDisplayValue: DateFormatter = (input) => {
		if (!Array.isArray(input.date) || !input.date.length) return '';
		if (input.date.length <= displayLimit) return input.date.map(date => date ? parser.format(toDateString(date)) : '').join('; ');
		return t('dates.DatePickerInputMulti.multiple_selected', { count: input.date.length });
	};

	//
	// C. Render components

	return (
		<MantineDatePickerInput
			leftSection={leftSection}
			placeholder={t('dates.DatePickerInputMulti.placeholder')}
			{...props}
			onChange={handleChange}
			type="multiple"
			value={value?.map(toCalendarDate) ?? []}
			valueFormatter={formatDisplayValue}
		/>
	);
}
