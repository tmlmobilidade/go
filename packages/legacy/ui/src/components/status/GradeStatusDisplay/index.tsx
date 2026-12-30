'use client';

import { type GradeStatus } from '@tmlmobilidade/go-types-shared';
import { Tag } from '@tmlmobilidade/go-ui-components';
import { useTranslation } from 'react-i18next';

/* * */

interface GradeStatusDisplayProps {
	tooltip?: null | string
	value?: GradeStatus | null
}

/* * */

export function GradeStatusDisplay({ tooltip, value }: GradeStatusDisplayProps) {
	//

	const { t } = useTranslation();

	if (!value) return;

	return (
		<>
			{value === 'pass' && <Tag label={t('shared:status.grade_status.pass')} tooltip={tooltip} variant="success" filled />}
			{value === 'fail' && <Tag label={t('shared:status.grade_status.fail')} tooltip={tooltip} variant="danger" />}
			{value === 'skip' && <Tag label={t('shared:status.grade_status.skip')} tooltip={tooltip} variant="muted" />}
			{value === 'error' && <Tag label={t('shared:status.grade_status.error')} tooltip={tooltip} variant="danger" filled />}
		</>
	);
}
