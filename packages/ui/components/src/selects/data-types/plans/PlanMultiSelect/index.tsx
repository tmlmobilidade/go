'use client';

import { Select as MantineSelect, type SelectProps as MantineSelectProps } from '@mantine/core';
import { IconCheck } from '@tabler/icons-react';

export { type ComboboxItem, type ComboboxItemGroup } from '@mantine/core';

import { Section } from '../../../../layout';
import { IdTag } from '../../../../tags';
import { Label } from '../../../../text';

/* * */

export interface AgencySelectDataItem {
	checked?: boolean
	description?: string
	disabled?: boolean
	keywords?: string
	label: string
	sortLabel?: string
	value: string
};

/* * */

export interface AgencySelectProps extends MantineSelectProps {

	/**
	 * The data items to be displayed in the Select component.
	 * Supports Mantine's grouped options as well as `SelectDataItem` values.
	 */
	data?: MantineSelectProps['data']

};

const renderSelectOption: MantineSelectProps['renderOption'] = ({ checked, option }) => (
	<Section alignItems="center" flexDirection="row" gap="sm" padding="sm">
		<IdTag id={option.value} />
		<Label size="md" singleLine>{option.label}</Label>
		{checked && <IconCheck />}
	</Section>
);

/**
 * Renders a Select component with customized default props.
 */
export function PlanMultiSelect(props: AgencySelectProps) {
	return (
		<MantineSelect
			allowDeselect={props.clearable ?? true}
			clearable={props.clearable ?? true}
			limit={25}
			nothingFoundMessage={props.nothingFoundMessage || 'Nenhum resultado encontrado'}
			placeholder="Selecione uma opção..."
			searchable
			withAlignedLabels
			{...props}
			renderOption={props.renderOption ?? renderSelectOption}
		/>
	);
}
