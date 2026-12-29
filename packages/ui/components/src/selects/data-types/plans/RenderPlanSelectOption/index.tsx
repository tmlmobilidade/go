'use client';

import { IconArrowRight, IconCheck } from '@tabler/icons-react';

import styles from './styles.module.css';

import { Indicator } from '../../../../display/Indicator';
import { Section } from '../../../../layout/Section';
import { IdTag } from '../../../../tags/IdTag';
import { Label } from '../../../../text/Label';
import { type PlanSelectOption } from '../shared/plan-select-option';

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
		<Section alignItems="center" flexDirection="row" gap="xs" padding="none">

			{option.temporal_status === 'expired' && <Indicator variant="muted" />}
			{option.temporal_status === 'active' && <Indicator variant="primary" filled />}
			{option.temporal_status === 'upcoming' && <Indicator variant="primary" />}

			<IdTag id={option.value} />

			<Section gap="xs" padding="sm">
				<Label size="md" singleLine>{option.agency_name}</Label>
				<Section alignItems="center" flexDirection="row" gap="xs" padding="none">
					<p className={styles.date}>{option.active_from_display}</p>
					<IconArrowRight className={styles.arrow} size={16} />
					<p className={styles.date}>{option.active_until_display}</p>
				</Section>
			</Section>

			{checked && <IconCheck />}

		</Section>
	);
}
