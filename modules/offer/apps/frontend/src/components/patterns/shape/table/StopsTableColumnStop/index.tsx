'use client';

import { PAGE_REGISTRY } from '@tmlmobilidade/go-consts-registries';
import { PatternsDetailPathItem } from '@tmlmobilidade/go-offer-pckg-types';
import { Text } from '@tmlmobilidade/ui';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import styles from '../styles.module.css';

/* * */

export function PathTableColumnStop({ pathItem }: { pathItem: PatternsDetailPathItem }) {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const router = useRouter();

	//
	// B. Handle actions

	const handleOpenStop = () => {
		if (pathItem.stop_id) {
			router.push(PAGE_REGISTRY.infrastructure.STOPS_DETAIL(String(pathItem.stop_id)));
		}
	};

	const stopLocationInfo = useMemo(() => {
		const location = pathItem.stop?.location;
		if (!location) return null;
		const { neighbourhood, secondary } = location;
		return neighbourhood && neighbourhood.name !== secondary.name ? `${neighbourhood.name}, ${secondary.name}` : secondary.name;
	}, [pathItem.stop?.location]);

	//
	// C. Render components

	if (!pathItem.stop) {
		return (
			<div className={styles.column} style={{ padding: 'var(--size-spacing-sm) 0' }}>
				<div className={styles.sequenceStop}>
					<Text size="sm">{t('patterns:shape.PathTableColumnStop.stop_id')}{pathItem.stop_id}</Text>
				</div>
			</div>
		);
	}

	return (
		<div className={styles.column} style={{ padding: 'var(--size-spacing-sm) 0' }}>
			<div className={styles.sequenceStop} onClick={handleOpenStop}>
				<Text>{pathItem.stop.name}</Text>
				{stopLocationInfo && <Text size="sm">{stopLocationInfo}</Text>}
				<Text c="var(--color-system-text-200)" size="xs">#{pathItem.stop._id}</Text>
			</div>
		</div>
	);

	//
}
