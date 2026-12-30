/* * */

import { Section } from '@tmlmobilidade/go-ui-components';
import { Collapsible } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { ParametersListView } from '../../shape/parameters/list/ParametersListView';

/* * */

export function PatternDetailSectionTravelTimes() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	//
	// B. Render components

	return (
		<Collapsible
			description={t('patterns:detail.PatternDetailSectionTravelTimes.travel_times_hint')}
			title={t('patterns:detail.PatternDetailSectionTravelTimes.travel_times')}
		>
			<Section>
				<ParametersListView />
			</Section>
		</Collapsible>
	);
}
