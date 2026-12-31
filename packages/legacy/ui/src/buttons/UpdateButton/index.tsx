'use client';

import { useHotkeys } from '@mantine/hooks';
import { useTranslation } from 'react-i18next';

import { Button } from '../Button';

/* * */

interface UpdateButtonProps {
	isDisabled?: boolean
	isLoading?: boolean
	onClick: (() => void) | undefined
}

/* * */

export function UpdateButton({ isDisabled, isLoading, onClick }: UpdateButtonProps) {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();

	//
	// B. Handle actions

	const handleClick = () => {
		// If the button is loading or in read-only mode,
		// do not trigger the onClick action
		if (isLoading || isDisabled || !onClick) return;
		// Trigger the onClick action
		onClick();
	};

	useHotkeys([['mod+S', (event) => {
		// Skip if onClick is not provided
		if (!onClick) return;
		// Skip if the event has already been handled
		if (event.defaultPrevented) return;
		// Prevent the default browser action
		// for this hotkey combination
		event.preventDefault();
		if (!event.repeat) handleClick();
	}, { preventDefault: false }]], [], true);

	//
	// C. Render components

	return (
		<Button
			disabled={isDisabled || !onClick}
			label={t('shared:components.buttons.UpdateButton.label')}
			loading={isLoading}
			onClick={handleClick}
			variant="primary"
		/>
	);
}
