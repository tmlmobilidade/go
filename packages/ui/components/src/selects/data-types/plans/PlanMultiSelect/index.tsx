'use client';

import { MultiSelect as MantineMultiSelect, type MultiSelectProps as MantineMultiSelectProps } from '@mantine/core';

import { useUiTranslation } from '../../../../i18n/use-ui-translation';
import { type PlanSelectOption } from '../shared/plan-select-option';
import { renderPlanSelectOption } from '../shared/render-select-option';

/* * */

type PlanMultiSelectProps = Pick<
	MantineMultiSelectProps,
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
 * Renders a MultiSelect component with customized default props.
 */
export function PlanMultiSelect(props: PlanMultiSelectProps) {
	//

	//
	// A. Setup variables

	const { t } = useUiTranslation();

	//
	// B. Render components

	return (
		<MantineMultiSelect
			clearable={props.clearable ?? true}
			limit={25}
			{...props}
			nothingFoundMessage={props.data?.length === 0 ? t('selects.PlanMultiSelect.no_data') : t('selects.PlanMultiSelect.nothing_found_message')}
			placeholder={t('selects.PlanMultiSelect.placeholder')}
			renderOption={renderPlanSelectOption}
			searchable
			withAlignedLabels
		/>
	);
}
