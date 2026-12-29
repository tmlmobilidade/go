/* * */

import { type OperationalDateInt } from '@tmlmobilidade/go-types-shared';
import { TagGroup, type TagProps } from '@tmlmobilidade/go-ui-components';
import { Dates } from '@tmlmobilidade/go-utils-dates';

/* * */

interface HolidaysListCellDatesProps {
	dates: OperationalDateInt[]
}

/* * */

export function HolidaysListCellDates({ dates }: HolidaysListCellDatesProps) {
	//

	//
	// A. Transform data

	const preparedTags = [...dates]
		.sort((a, b) => Number(a) - Number(b))
		.map((item): TagProps => {
			return {
				label: Dates
					.fromOperationalDateInt(item, 'Europe/Lisbon')
					.toFormat('dd-MM-yyyy'),
				variant: 'muted',
			};
		});

	//
	// B. Render components

	return (

		<TagGroup limit={4} tags={preparedTags} />

	);

	//
}
