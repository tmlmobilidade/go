'use client';

import { ActionIcon } from '@mantine/core';
import { IconLockFilled, IconLockOpen2 } from '@tabler/icons-react';
import { Tooltip } from '@tmlmobilidade/go-ui-components';

/* * */

interface LockButtonProps {
	isDisabled?: boolean
	isLoading?: boolean
	isLocked: boolean | undefined
	onClick: (() => void) | undefined
	tooltip?: string
}

/**
 * A button component that represents a lock state.
 * It can be either locked or unlocked and triggers an action when clicked.
 */
export function LockButton({ isDisabled, isLoading, isLocked, onClick, tooltip }: LockButtonProps) {
	//

	//
	// A. Handle actions

	const handleClick = () => {
		// Skip if onClick is not provided
		if (!onClick) return;
		// If the button is loading or in read-only mode,
		// do not trigger the onClick action
		if (isLoading || isDisabled || isLocked === undefined) return;
		// Trigger the onClick action
		onClick();
	};

	//
	// B. Render components

	if (isLocked) {
		return (
			<Tooltip
				label={tooltip ?? 'Desbloquear'}
				position="bottom"
				withArrow
			>
				<span>
					<ActionIcon
						aria-label={tooltip ?? 'Desbloquear'}
						color="var(--color-status-success-primary)"
						disabled={isDisabled || isLocked === undefined || !onClick}
						loading={isLoading}
						onClick={handleClick}
						variant="subtle"
					>
						<IconLockFilled />
					</ActionIcon>
				</span>
			</Tooltip>
		);
	}

	return (
		<Tooltip
			label={tooltip ?? 'Bloquear'}
			position="bottom"
			withArrow
		>
			<ActionIcon
				aria-label={tooltip ?? 'Bloquear'}
				disabled={isDisabled || isLocked === undefined || !onClick}
				loading={isLoading}
				onClick={handleClick}
				variant="default"
			>
				<IconLockOpen2 />
			</ActionIcon>
		</Tooltip>
	);
}
