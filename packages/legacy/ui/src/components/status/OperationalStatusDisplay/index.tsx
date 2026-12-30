'use client';

import { IconFlag3Filled, IconPlayerPlayFilled, IconPlayerTrackNextFilled, IconX } from '@tabler/icons-react';
import { type OperationalStatus } from '@tmlmobilidade/go-types-shared';
import { Tag } from '@tmlmobilidade/go-ui-components';
import { useTranslation } from 'react-i18next';

/* * */

interface OperationalStatusDisplayProps {
	value?: null | OperationalStatus
}

/* * */

export function OperationalStatusDisplay({ value }: OperationalStatusDisplayProps) {
	//

	const { t } = useTranslation();

	if (value === 'scheduled') {
		return <Tag icon={<IconPlayerTrackNextFilled />} label={t('shared:status.operational_status.scheduled')} variant="muted" />;
	}

	if (value === 'missed') {
		return <Tag icon={<IconX stroke={4} />} label={t('shared:status.operational_status.missed')} variant="danger" filled />;
	}

	if (value === 'running') {
		return <Tag icon={<IconPlayerPlayFilled />} label={t('shared:status.operational_status.running')} variant="primary" filled />;
	}

	if (value === 'ended') {
		return <Tag icon={<IconFlag3Filled />} label={t('shared:status.operational_status.ended')} variant="secondary" />;
	}
}
