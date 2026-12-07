'use client';

import { Pane } from '@tmlmobilidade/ui';

// import { VehiclesCreateFlags } from '../VehiclesCreateFlags';
import { VehiclesCreateHeader } from '../VehiclesCreateHeader';
import { VehiclesCreateInfos } from '../VehiclesCreateInfos';
import { VehiclesCreateSpecifications } from '../VehiclesCreateSpecifications';

/* * */

export function VehiclesCreate() {
	return (
		<Pane header={[<VehiclesCreateHeader key="header" />]}>
			<VehiclesCreateInfos />
			{/* <VehiclesCreateFlags /> */}
			<VehiclesCreateSpecifications />
		</Pane>
	);
}
