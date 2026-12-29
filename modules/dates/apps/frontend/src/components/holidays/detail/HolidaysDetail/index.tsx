'use client';

import { ErrorDisplay, Grid, Pane } from '@tmlmobilidade/ui';
import { Section } from '@tmlmobilidade/go-ui-components';

import { HolidaysDatesSelector } from '../HolidaysDatesSelector';
import { HolidaysDetailBasicInfo } from '../HolidaysDetailBasicInfo';
import { HolidaysDetailHeader } from '../HolidaysDetailHeader';
import { useHolidaysDetailData } from '../use-holidays-detail-data';

/* * */

export function HolidaysDetail() {
	//

	//
	// A. Fetch data

	const { error, isLoading } = useHolidaysDetailData();

	//
	// B. Render components

	return (
		<Pane header={[<HolidaysDetailHeader key="header" />]} isLoading={isLoading}>
			{error ? (
				<ErrorDisplay message={error} />
			) : (
				<Section>
					<Grid columns="a" gap="lg">
						<HolidaysDetailBasicInfo />
						<HolidaysDatesSelector />
					</Grid>
				</Section>
			)}
		</Pane>
	);

	//
}
