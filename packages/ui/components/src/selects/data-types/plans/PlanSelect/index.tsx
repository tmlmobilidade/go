'use client';

import { Select as MantineSelect, type SelectProps as MantineSelectProps } from '@mantine/core';

import { type PlanSelectOption } from '../shared/plan-select-option';
import { renderPlanSelectOption } from '../shared/render-select-option';

/* * */

export interface PlanSelectProps extends MantineSelectProps {

	/**
	 * The data items to be displayed in the Select component.
	 * Use `toPlanSelectOption()` to convert your plan data into `PlanSelectOption` items.
	 */
	data?: PlanSelectOption[]

};

/**
 * Renders a Select component with customized default props.
 */
export function PlanSelect(props: PlanSelectProps) {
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
			renderOption={renderPlanSelectOption}
		/>
	);
}
