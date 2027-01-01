'use client';

import { usePlanDetailContext } from '@/components/plans/detail/PlanDetailForm.context';
import { IdTag, Label, Section, Surface } from '@tmlmobilidade/go-ui-components';
import { Collapsible } from '@tmlmobilidade/ui';

import { PlanDetailSectionAdminOrganizer } from '../PlanDetailSectionAdminOrganizer';
import { PlanDetailSectionAdminRidesFeeder } from '../PlanDetailSectionAdminRidesFeeder';

/* * */

export function PlanDetailSectionAdmin() {
	//

	//
	// A. Setup variables

	const planDetailContext = usePlanDetailContext();

	//
	// B. Render components

	return (
		<Collapsible
			description="Configurações avançadas."
			title="Admin"
		>
			<Section gap="sm">

				<Surface variant="primary" elevated>
					<Section gap="sm">
						<Label caps>Plan Unique Hash</Label>
						<IdTag id={planDetailContext.data.plan?.hash || 'N/A'} copyOnClick />
					</Section>
				</Surface>

				<PlanDetailSectionAdminOrganizer />

				<PlanDetailSectionAdminRidesFeeder />

			</Section>
		</Collapsible>
	);
}
