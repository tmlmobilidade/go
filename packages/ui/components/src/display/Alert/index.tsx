'use client';

import { Alert as MantineAlert, type AlertProps as MantineAlertProps } from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';

/* * */

type AlertProps = Exclude<
	MantineAlertProps,
	| 'children'
	| 'variant'
> & {
	message?: string
	status?: 'danger' | 'info' | 'success' | 'warning'
};

/**
 * Renders a Alert component with customized default props.
 */
export function Alert(props: AlertProps) {
	//

	//
	// A. Setup variables

	const color = (() => {
		switch (props.status) {
			case 'danger':
				return 'var(--color-status-danger-primary)';
			case 'info':
				return 'var(--color-status-info-primary)';
			case 'success':
				return 'var(--color-status-success-primary)';
			case 'warning':
				return 'var(--color-status-warning-primary)';
			default:
				return 'var(--color-status-info-primary)';
		}
	})();

	//
	// B. Render components

	return (
		<MantineAlert
			icon={<IconAlertCircle />}
			{...props}
			color={color}
			variant="light"
			w="100%"
		>
			{props.message}
		</MantineAlert>
	);
}
