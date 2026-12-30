'use client';

import { useTranslation } from 'react-i18next';

import { Button } from '../Button';

/* * */

interface CreateButtonProps {
	isDisabled?: boolean
	isLoading?: boolean
	onClick: (() => void) | undefined
}

/* * */

export function CreateButton({ isDisabled, isLoading, onClick }: CreateButtonProps) {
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

	//
	// C. Render components

	return (
		<Button
			disabled={isDisabled || !onClick}
			label={t('shared:components.buttons.CreateButton.label')}
			loading={isLoading}
			onClick={handleClick}
			variant="primary"
		/>
	);
}
