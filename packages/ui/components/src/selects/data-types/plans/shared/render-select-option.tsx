'use client';

import { IconCheck } from '@tabler/icons-react';

import { Section } from '../../../../layout/Section';
import { IdTag } from '../../../../tags/IdTag';
import { Label } from '../../../../text/Label';
import { type PlanSelectOption } from './plan-select-option';

/* * */

interface RenderPlanSelectOptionParams {
	checked: boolean
	option: PlanSelectOption
}

/**
 * Renders the option item for a `PlanSelect` or `PlanMultiSelect` components.
 */
export function renderPlanSelectOption({ checked, option }: RenderPlanSelectOptionParams) {
	return (
		<Section alignItems="center" flexDirection="row" gap="sm" padding="sm">
			<IdTag id={option.value} />
			<Label size="md" singleLine>{option.keywords}</Label>
			{checked && <IconCheck />}
		</Section>
	);
}
