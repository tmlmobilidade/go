'use client';

import { Label, Section } from '@tmlmobilidade/go-ui-components';
import { FilterWrapper, Spacer, TimeInput } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import { useRidesListFilterDepartureTime } from './use-rides-list-filter-departure-time';

/* * */

export function RidesListFilterDepartureTime() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const filterDepartureTime = useRidesListFilterDepartureTime();

	//
	// B. Render components

	return (
		<FilterWrapper
			active={filterDepartureTime.isActive}
			label={t('default:list.RidesListFilterDepartureTime.label')}
		>
			<Section gap="sm" height="auto" padding="md" width="auto">
				<Label size="md">{t('default:list.RidesListFilterDepartureTime.start')}</Label>
				<TimeInput
					onChange={filterDepartureTime.setStart}
					onDelete={() => filterDepartureTime.setStart('')}
					value={filterDepartureTime.start || undefined}
					deletable
				/>
				<Spacer />
				<Label size="md">{t('default:list.RidesListFilterDepartureTime.end')}</Label>
				<TimeInput
					onChange={filterDepartureTime.setEnd}
					onDelete={() => filterDepartureTime.setEnd('')}
					value={filterDepartureTime.end || undefined}
					deletable
				/>
			</Section>
		</FilterWrapper>
	);
}
