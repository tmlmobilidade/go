'use client';

/* * */

import { useParameterCreateContext } from '@/components/patterns/shape/parameters/create/ParameterCreate.context';
import { IconArrowNarrowDown, IconClockPause, IconGauge } from '@tabler/icons-react';
import { PatternsDetailPathItem } from '@tmlmobilidade/go-offer-pckg-types';
import { formatDistanceMeters } from '@tmlmobilidade/go-utils-offer';
import { Divider, NumberInput, StandardFormController, Text } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import styles from './styles.module.css';

/* * */

interface ParameterCreateStopItemProps {
	distance: null | number
	index: number
	isLast: boolean
	nextPathItem?: PatternsDetailPathItem
	pathItem: PatternsDetailPathItem
	travelTime: string
}

/* * */

export function ParameterCreateStopItem({ distance, index, isLast, nextPathItem, pathItem, travelTime }: ParameterCreateStopItemProps) {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const ctx = useParameterCreateContext();

	//
	// B. Transform data

	const distanceLabel = distance != null && distance > 0
		? formatDistanceMeters(distance)
		: null;

	//
	// B. Render components

	return (
		<div className={styles.card}>
			{/* Stop header row: name + dwell input */}
			<div className={styles.stopRow}>
				<div className={styles.stopInfo}>
					<Text weight="semibold">
						{index + 1}. {pathItem.stop?.name ?? `Paragem ${pathItem.stop_id}`}
					</Text>
					<Text c="var(--color-system-text-200)" size="xs">
						#{pathItem.stop_id}
					</Text>
				</div>
				<StandardFormController
					control={ctx.form.control}
					name={`path.${index}.dwell_time`}
					render={({ field, fieldState }) => (
						<NumberInput
							aria-label={t('patterns:shape.ParameterCreateStopItem.dwell_sequence', { sequence: index + 1 })}
							error={fieldState.error ? t('default:scheduling.copy.validNonnegativeNumber') : undefined}
							leftSection={<IconClockPause size={14} />}
							max={900}
							min={0}
							placeholder={t('patterns:shape.ParameterCreateStopItem.seconds')}
							size="xs"
							step={10}
							suffix={t('patterns:shape.ParameterCreateStopItem.seconds')}
							{...field}
							value={field.value ?? ''}
						/>
					)}
				/>
			</div>

			{/* Segment section */}
			<Divider />
			<div className={styles.segmentRow}>
				{isLast
					? (
						<Text c="var(--color-system-text-200)" size="sm">{t('default:scheduling.copy.tripEnd')}</Text>
					)
					: (
						<>
							<div className={styles.segmentInfo}>
								<div className={styles.segmentDestination}>
									<IconArrowNarrowDown size={14} />
									<Text size="sm">
										{t('default:scheduling.copy.toStop', '', { stop: nextPathItem?.stop?.name ?? t('default:scheduling.copy.stopFallback', '', { id: nextPathItem?.stop_id ?? '' }) })}
									</Text>
								</div>
								<Text c="var(--color-system-text-200)" size="xs">
									{[distanceLabel, travelTime].filter(Boolean).join(' · ')}
								</Text>
							</div>
							<StandardFormController
								control={ctx.form.control}
								name={`path.${index + 1}.avg_speed`}
								render={({ field, fieldState }) => (
									<NumberInput
										aria-label={t('default:scheduling.copy.segmentSpeed', '', { sequence: index + 1 })}
										error={fieldState.error ? t('default:scheduling.copy.validNonnegativeNumber') : undefined}
										leftSection={<IconGauge size={14} />}
										min={0}
										placeholder="km/h"
										size="xs"
										step={1}
										suffix=" km/h"
										{...field}
										value={field.value ?? ''}
									/>
								)}
							/>
						</>
					)}
			</div>
		</div>
	);
}
