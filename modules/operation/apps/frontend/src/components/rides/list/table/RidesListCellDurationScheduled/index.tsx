'use client';

import { type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { Tag } from '@tmlmobilidade/go-ui-components';
import { displayDuration } from '@tmlmobilidade/ui';
import { useMemo } from 'react';

/* * */

interface RidesListCellDurationScheduledProps {
	endTimeScheduled?: null | UnixMilliseconds
	startTimeScheduled?: null | UnixMilliseconds
}

/* * */

export function RidesListCellDurationScheduled({ endTimeScheduled, startTimeScheduled }: RidesListCellDurationScheduledProps) {
	//

	const scheduledDurationDisplay = useMemo(() => {
		return displayDuration(startTimeScheduled, endTimeScheduled, { signed: false });
	}, [startTimeScheduled, endTimeScheduled]);

	if (!scheduledDurationDisplay) return null;

	return <Tag label={scheduledDurationDisplay} variant="muted" />;
}
