'use client';

import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { type OperationalTime } from '@tmlmobilidade/go-types-shared';
import { fromOperationalDateTimeToUnixMilliseconds } from '@tmlmobilidade/go-utils-dates';
import { CloseButton, keepUrlParams, Surface } from '@tmlmobilidade/ui';
import { Popup } from '@vis.gl/react-maplibre';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import styles from './styles.module.css';

import { type RidesMapRecord } from '../../../../utils/build-rides-map-features';

/* * */

export interface RidesMapSelection {
	latitude: number
	longitude: number
	records: RidesMapRecord[]
	selection: string
}

interface RidesListMapPopupProps {
	onClose: () => void
	value: RidesMapSelection
}

/* * */

export function RidesListMapPopup({ onClose, value }: RidesListMapPopupProps) {
	//

	//
	// A. Convert operational times only for the clicked location, including times after midnight.

	const { i18n, t } = useTranslation('default', { keyPrefix: 'list.RidesListMapPopup' });
	const router = useRouter();

	const rows = useMemo(() => value.records.map(({ color, ride, stop }) => {
		const scheduledTime = (time: OperationalTime) => fromOperationalDateTimeToUnixMilliseconds({
			operational_date: ride.operational_date,
			operational_time: time,
			timezone: ride.timezone,
		});
		const start = stop ? scheduledTime(stop.arrival_time) : Number(ride.start_time_scheduled);
		const end = stop ? scheduledTime(stop.departure_time ?? stop.arrival_time) : Number(ride.end_time_scheduled);
		return { color, end, ride, start, stop };
	}).sort((a, b) => a.start - b.start), [value.records]);

	const formatter = useMemo(() => new Intl.DateTimeFormat(i18n.language, { dateStyle: 'short', hourCycle: 'h23', timeStyle: 'medium' }), [i18n.language]);

	//
	// B. Render components

	return (
		<Popup className={styles.popup} closeButton={false} closeOnClick={false} latitude={value.latitude} longitude={value.longitude} offset={10}>
			<Surface elevated>
				<div className={styles.header}>
					<strong>{t('title', { count: rows.length })}</strong>
					<CloseButton ariaLabel={t('close')} onClick={onClose} type="close" />
				</div>
				<div className={styles.records}>
					{rows.map(({ color, end, ride, start, stop }, index) => (
						<button
							key={`${ride._id}-${index}`}
							className={styles.record}
							onClick={() => router.push(keepUrlParams(PAGE_REGISTRY.operation.RIDES_DETAIL(ride._id)))}
							type="button"
						>
							<strong>
								<span aria-hidden="true" className={styles.swatch} style={{ backgroundColor: color }} />
								{ride.shape_id} · {ride.headsign}
							</strong>
							<span>{stop ? t('stop', { id: stop.stop_id, name: stop.stop_name, sequence: stop.stop_sequence }) : t('scheduled')}</span>
							<span>{formatter.format(start)}{end !== start && ` – ${formatter.format(end)}`}</span>
							<span className={styles.link}>{t('open', { id: ride._id })}</span>
						</button>
					))}
				</div>
			</Surface>
		</Popup>
	);
}
