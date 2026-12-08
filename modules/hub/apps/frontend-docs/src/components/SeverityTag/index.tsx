/* * */

import styles from './styles.module.css';

/* * */

const SEVERITY_LABELS = {
	error: 'Erro',
	info: 'Info',
	warning: 'Aviso',
} as const;

export type DocsSeverity = keyof typeof SEVERITY_LABELS;

/* * */

export function SeverityTag({ severity }: { severity: DocsSeverity }) {
	return (
		<span className={styles.tag} data-severity={severity}>
			<span className={styles.label}>{SEVERITY_LABELS[severity]}</span>
		</span>
	);
}
