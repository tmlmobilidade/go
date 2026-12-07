'use client';

/* * */

import { getStopFlagStopIds, getStopLocationLabel } from '@/components/patterns/shape/shape-editor/ShapeEditorStopSelect/stop-options';
import { type PatternsStopListItem } from '@tmlmobilidade/go-offer-pckg-types';
import { Section, Text } from '@tmlmobilidade/ui';

import styles from './styles.module.css';

/* * */

interface ShapeEditorStopSelectOptionProps {
	sequence?: number
	showFlagStopIds?: boolean
	stop: Pick<PatternsStopListItem, '_id' | 'flags' | 'location' | 'name'>
}

/* * */

export function ShapeEditorStopSelectOption({ sequence, showFlagStopIds = true, stop }: ShapeEditorStopSelectOptionProps) {
	//

	//
	// A. Setup variables

	const flagStopIds = getStopFlagStopIds(stop);
	const locationLabel = getStopLocationLabel(stop);

	//
	// B. Render component

	return (
		<Section className={styles.option} gap="xs" padding="none">
			<Section alignItems="center" className={styles.titleRow} flexDirection="row" gap="sm" justifyContent="space-between" padding="none">
				<Text className={styles.name} size="sm" weight="semibold">
					{sequence !== undefined ? `${sequence}. ` : ''}{stop.name}
				</Text>
				<Text className={styles.mainId} size="xs" weight="semibold">#{stop._id}</Text>
			</Section>
			{locationLabel && (
				<Text className={styles.location} size="xs">{locationLabel}</Text>
			)}
			{showFlagStopIds && flagStopIds.length > 0 && (
				<Section alignItems="center" flexDirection="row" flexWrap="wrap" gap="sm" padding="none">
					{flagStopIds.map(flagStopId => (
						<Text key={flagStopId} className={styles.id} size="xs">{flagStopId}</Text>
					))}
				</Section>
			)}
		</Section>
	);

	//
}