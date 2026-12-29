'use client';

import { Select as MantineSelect, type SelectProps as MantineSelectProps } from '@mantine/core';

import { useUiTranslation } from '../../../../i18n/use-ui-translation';
import { type PlanSelectOption } from '../shared/plan-select-option';
import { renderPlanSelectOption } from '../shared/render-select-option';

/* * */

type PlanSelectProps = Pick<
	MantineSelectProps,
	| 'clearable'
	| 'data'
	| 'disabled'
	| 'error'
	| 'label'
	| 'limit'
	| 'onChange'
	| 'value'
	| 'w'
	| 'withAsterisk'
> & {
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
			{...props}
			nothingFoundMessage={props.data?.length === 0 ? t('selects.PlanSelect.no_data') : t('selects.PlanSelect.nothing_found_message')}
			placeholder={t('selects.PlanSelect.placeholder')}
			renderOption={renderPlanSelectOption}
			searchable
			withAlignedLabels
		/>
	);
}
