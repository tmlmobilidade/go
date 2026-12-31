'use client';

import { Select as MantineSelect, type SelectProps as MantineSelectProps } from '@mantine/core';
import { useTranslation } from 'react-i18next';

/* * */

export type SelectProps = Exclude<
	MantineSelectProps,
	| 'allowDeselect'
	| 'nothingFoundMessage'
	| 'placeholder'
	| 'searchable'
	| 'withAlignedLabels'
>;

/**
 * Renders a Select component with customized default props.
 */
export function Select(props: SelectProps) {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('ui-components');

	//
	// B. Render components

	return (
		<MantineSelect
			clearable={props.clearable ?? true}
			limit={25}
			{...props}
			allowDeselect={props.clearable ?? true}
			nothingFoundMessage={props.data?.length === 0 ? t('selects.Select.no_data') : t('selects.Select.nothing_found_message')}
			placeholder={t('selects.Select.placeholder')}
			searchable
			withAlignedLabels
		/>
	);
}
