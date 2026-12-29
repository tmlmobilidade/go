'use client';

import { API_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type Plan } from '@tmlmobilidade/go-types-operation';
import { IdTag, Label, Section, Surface, Tag } from '@tmlmobilidade/go-ui-components';
import { Button, fetchApiData, ProcessingStatusDisplay, useHandleAction } from '@tmlmobilidade/ui';

import { usePlansDetailData } from '../use-plans-detail-data';
import { usePlansDetailPlanId } from '../use-plans-detail-plan-id';

/* * */

export function PlanDetailSectionAdminRidesFeeder() {
	//

	//
	// A. Setup variables

	const { planId } = usePlansDetailPlanId();
	const { data: planData, mutate: mutatePlanData } = usePlansDetailData();

	//
	// B. Transform data

	const isSameHash = planData?.apps?.rides_feeder?.last_hash === planData?.hash;

	//
	// C. Handle actions

	const { action: handleClearRidesFeederHash, isLoading } = useHandleAction({
		fetchFn: async () => fetchApiData<Plan>({ method: 'POST', url: API_REGISTRY.operation.PLANS_DETAIL_ADMIN_RIDES_FEEDER_CLEAR_HASH(planId) }),
		onSuccess: (response) => {
			mutatePlanData(response);
		},
	});

	//
	// D. Render components

	return (
		<Surface variant="primary" elevated>
			<Section gap="sm">
				<Label caps>rides_feeder</Label>
				<IdTag id={planData?.apps?.rides_feeder?.last_hash || 'N/A'} copyOnClick />
				<Tag label={isSameHash ? 'MATCH' : 'MISMATCH'} variant={isSameHash ? 'success' : 'warning'} filled />
				<ProcessingStatusDisplay value={planData?.apps?.rides_feeder?.status} />
				<Button label="Clear rides_feeder hash" loading={isLoading} onClick={handleClearRidesFeederHash} />
			</Section>
		</Surface>
	);
}
