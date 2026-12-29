'use client';

import { MultiSelect as MantineMultiSelect, type MultiSelectProps as MantineMultiSelectProps } from '@mantine/core';

import { useUiTranslation } from '../../i18n/use-ui-translation';
import { useMultiSelectPaste } from './use-multi-select-paste';

/* * */

interface MultiSelectProps extends MantineMultiSelectProps {

	/**
	 * The `key` prop is required to ensure correct re-mounting behavior.
	 * Use the `form.key('fieldName')` method to generate a unique key based on the form state.
	 */
	key?: string

}

/**
 * Renders a multi-select dropdown component.
 * Supports pasting comma-separated values; only values that exist in data are applied.
 */
export function MultiSelect({ data, defaultValue, onChange, onPaste, value, ...props }: MultiSelectProps) {
	const { t } = useUiTranslation();
	const handlePaste = useMultiSelectPaste({ data, defaultValue, onChange, onPaste, value });

	return (
		<MantineMultiSelect
			clearable={props.clearable ?? true}
			data={data}
			defaultValue={defaultValue}
			limit={props.limit ?? 50}
			nothingFoundMessage={t('selects.MultiSelect.nothing_found_message')}
			onChange={onChange}
			onPaste={handlePaste}
			placeholder={t('selects.MultiSelect.placeholder')}
			value={value}
			searchable
			selectFirstOptionOnDropdownOpen
			withAlignedLabels
			{...props}
		/>
	);
}
