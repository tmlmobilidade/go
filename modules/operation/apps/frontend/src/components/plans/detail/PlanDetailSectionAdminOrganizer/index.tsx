'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries'; import { type Plan } from '@tmlmobilidade/go-types-operation'; import { Button, fetchApiData, ProcessingStatusDisplay, useHandleAction } from '@tmlmobilidade/ui';
import { IdTag, Label, Section, Surface, Tag } from '@tmlmobilidade/go-ui-components';

import { usePlansDetailData } from '../use-plans-detail-data';
import { usePlansDetailPlanId } from '../use-plans-detail-plan-id';

/* * */

export function PlanDetailSectionAdminOrganizer() {
	//

	//
	// A. Setup variables

	const { planId } = usePlansDetailPlanId();
	const { data: planData, mutate: mutatePlanData } = usePlansDetailData();

	//
	// B. Transform data

	const isSameHash = planData?.apps?.organizer?.last_hash === planData?.hash;

	//
	// C. Handle actions

	const { action: handleClearOrganizerHash, isLoading } = useHandleAction({
		fetchFn: async () => fetchApiData<Plan>({ method: 'POST', url: API_REGISTRY.operation.PLANS_DETAIL_ADMIN_ORGANIZER_CLEAR_HASH(planId) }),
		onSuccess: (response) => {
			mutatePlanData(response);
		},
	});

	//
	// D. Render components

	return (
		<Surface variant="primary" elevated>
			<Section gap="sm">
				<Label caps>organizer</Label>
				<IdTag id={planData?.apps?.organizer?.last_hash || 'N/A'} copyOnClick />
				<Tag label={isSameHash ? 'MATCH' : 'MISMATCH'} variant={isSameHash ? 'success' : 'warning'} filled />
				<ProcessingStatusDisplay value={planData?.apps?.organizer?.status} />
				<Button label="Clear organizer hash" loading={isLoading} onClick={handleClearOrganizerHash} />
			</Section>
		</Surface>
	);
}
