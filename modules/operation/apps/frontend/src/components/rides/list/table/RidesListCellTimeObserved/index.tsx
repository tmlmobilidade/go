'use client';

import { type DelayStatus, type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { Section, Tag } from '@tmlmobilidade/go-ui-components';
import { DelayStatusDisplay, displayDuration, displayUnixMilliseconds } from '@tmlmobilidade/ui';
import { useMemo } from 'react';

/* * */

interface RidesListCellTimeObservedProps {
	delayStatus?: DelayStatus | null
	observedTimestamp?: null | UnixMilliseconds
	scheduledTimestamp?: null | UnixMilliseconds
}

/* * */

export function RidesListCellTimeObserved({ delayStatus, observedTimestamp, scheduledTimestamp }: RidesListCellTimeObservedProps) {
	//

	//
	// A. Transform data

	const observedTimeDisplay = useMemo(() => {
		return displayUnixMilliseconds(observedTimestamp);
	}, [observedTimestamp]);

	const durationDisplay = useMemo(() => {
		return displayDuration(scheduledTimestamp, observedTimestamp);
	}, [scheduledTimestamp, observedTimestamp]);

	const variantValue = useMemo(() => {
		if (delayStatus === 'early') return 'danger';
		if (delayStatus === 'ontime') return 'success';
		if (delayStatus === 'delayed') return 'warning';
	}, [delayStatus]);

	//
	// B. Render components

	return (
		<Section flexDirection="row" gap="sm" padding="none">
			{observedTimeDisplay && <Tag label={observedTimeDisplay} variant={variantValue} />}
			{delayStatus && <DelayStatusDisplay status={delayStatus} />}
			{durationDisplay && <Tag label={durationDisplay} variant={variantValue} />}
		</Section>
	);
}
