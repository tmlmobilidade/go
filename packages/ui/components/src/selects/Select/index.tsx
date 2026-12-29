'use client';

import { Select as MantineSelect, type SelectProps as MantineSelectProps } from '@mantine/core';

import { useUiTranslation } from '../../i18n/use-ui-translation';

/* * */

type SelectProps = Pick<
	MantineSelectProps,
	| 'clearable'
	| 'data'
	| 'renderOption'
	| 'w'
>;

/**
 * Renders a Select component with customized default props.
 */
export function Select(props: SelectProps) {
	//

	//
	// A. Setup variables

	const { t } = useUiTranslation();

	//
	// B. Render components

	return (
		<MantineSelect
			allowDeselect={props.clearable ?? true}
			clearable={props.clearable ?? true}
			limit={25}
			nothingFoundMessage={props.data?.length === 0 ? t('selects.Select.no_data') : t('selects.Select.nothing_found_message')}
			placeholder={t('selects.Select.placeholder')}
			searchable
			withAlignedLabels
			{...props}
		/>
	);
}
