'use client';

/* * */

import { type SeverityStatus } from '@tmlmobilidade/go-types-shared';

import styles from './styles.module.css';

import { useUiTranslation } from '../../i18n/use-ui-translation';
import { Tag } from '../Tag';

/* * */

export interface SeverityTagProps {
	dimmed?: boolean
	label?: string
	onClick?: () => void
	selected?: boolean
	severity: SeverityStatus
}

const SEVERITY_CONFIG = {
	error: { variant: 'danger' },
	info: { variant: 'info' },
	warning: { variant: 'warning' },
} as const satisfies Record<Exclude<SeverityStatus, 'ignore'>, { variant: 'danger' | 'info' | 'warning' }>;

/* * */

export function SeverityTag({ dimmed, label, onClick, selected, severity }: SeverityTagProps) {
	//

	//
	// A. Setup variables

	const { t } = useUiTranslation();

	//
	// B. Transform data

	if (severity === 'ignore') return null;

	const config = SEVERITY_CONFIG[severity];
	const tag = <Tag label={label ?? t(`tags.SeverityTag.${severity}.label`)} variant={config.variant} filled />;

	if (!onClick) return tag;

	//
	// C. Render components

	return (
		<button
			aria-label={t(`tags.SeverityTag.${severity}.filter`)}
			aria-pressed={selected}
			className={styles.clickable}
			onClick={onClick}
			type="button"
		>
			<span className={dimmed ? styles.dimmed : undefined}>{tag}</span>
		</button>
	);

	//
}
