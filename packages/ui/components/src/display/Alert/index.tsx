'use client';

import { IconAlertCircle } from '@tabler/icons-react';

import styles from './styles.module.css';

/* * */

interface AlertProps {
	icon?: React.ReactNode
	message?: string
	status?: 'danger' | 'info' | 'success' | 'warning'
	title: string
}

/**
 * Renders a Alert component with customized default props.
 */
export function Alert(props: AlertProps) {
	//

	//
	// B. Render components

	return (
		<div className={styles.root} data-status={props.status ?? 'info'}>
			<div className={styles.icon}>{props.icon ?? <IconAlertCircle />}</div>
			<div className={styles.content}>
				<div className={styles.title}>{props.title}</div>
				{props.message && <div className={styles.message}>{props.message}</div>}
			</div>
		</div>
	);
}
