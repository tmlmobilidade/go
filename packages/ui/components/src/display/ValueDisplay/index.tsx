/* * */

import { Skeleton } from '@mantine/core';

import styles from './styles.module.css';

import { Section, type SectionProps } from '../../layout/Section';
import { Surface, type SurfaceProps } from '../../layout/Surface';

/* * */

interface ValueDisplayProps {
	elevated?: SurfaceProps['elevated']
	footer?: React.ReactNode
	icon?: React.ReactNode
	isLoading?: boolean
	label: string
	padding?: SectionProps['padding']
	strong?: boolean
	value: React.ReactNode | string
	variant?: SurfaceProps['variant']
}

/* * */

export function ValueDisplay({ elevated, footer, icon, isLoading, label, padding, strong, value, variant = 'bordered' }: ValueDisplayProps) {
	return (
		<Surface elevated={elevated} variant={variant}>
			<Section gap="xs" padding={padding}>
				<p className={styles.label}>{label} {icon}</p>
				{isLoading
					? <Skeleton height={12} width={230} />
					: <div className={styles.value} data-strong={strong}>{value}</div>}
				{footer && <p className={styles.footer}>{footer}</p>}
			</Section>
		</Surface>
	);
}
