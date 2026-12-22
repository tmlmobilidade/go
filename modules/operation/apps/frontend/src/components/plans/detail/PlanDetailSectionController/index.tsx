'use client';

import { usePlanDetailContext } from '@/components/plans/detail/PlanDetailForm.context';
import { PermissionCatalog } from '@tmlmobilidade/go-types-permissions';
import { Button, Collapsible, HasPermission, ProcessingStatusDisplay, Section, Tag } from '@tmlmobilidade/ui';

/* * */

export function PlanDetailSectionController() {
	//

	//
	// A. Setup variables

	const planDetailContext = usePlanDetailContext();

	//
	// B. Render components

	return (
		<Collapsible
			description="Configurações relacionadas com a conversão deste plano em Rides."
			title="Definições SLA"
		>
			<Section gap="sm">

				<ProcessingStatusDisplay value={planDetailContext.data.plan.apps?.rides_feeder?.status} />

				<Tag label={planDetailContext.data.plan.hash || 'N/A'} variant="secondary" />
				<Tag label={planDetailContext.data.plan.apps?.rides_feeder?.last_hash || 'N/A'} variant="secondary" />

				<HasPermission
					action={PermissionCatalog.all.plans.actions.update_controller}
					resourceKey="agency_ids"
					scope={PermissionCatalog.all.plans.scope}
					value={planDetailContext.data.plan.agency_id}
				>
					<Button
						disabled={planDetailContext.flags.isReadOnly}
						label="Resetar checkpoints de processamento"
						loading={planDetailContext.flags.isSaving}
						onClick={planDetailContext.actions.controllerReprocessPlan}
					/>
				</HasPermission>

			</Section>
		</Collapsible>
	);

	//
}
