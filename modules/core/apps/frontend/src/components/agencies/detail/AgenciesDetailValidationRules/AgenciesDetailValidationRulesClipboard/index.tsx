'use client';

import { IconClipboard, IconCopy } from '@tabler/icons-react';
import { Button, Group, Modal, Textarea, useToast } from '@tmlmobilidade/ui';
import { type ChangeEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAgenciesDetailFormContext } from '../../AgenciesDetailForm.context';
import { useAgenciesDetailValidationRulesContext } from '../AgenciesDetailValidationRules.context';
import { parseAgenciesDetailValidationRulesClipboard } from './parse-agencies-detail-validation-rules-clipboard';

/* * */

export function AgenciesDetailValidationRulesClipboard() {
	//

	//
	// A. Setup variables

	const { t } = useTranslation('agencies', { keyPrefix: 'detail.AgenciesDetailValidationRulesClipboard' });
	const { form, status } = useAgenciesDetailFormContext();
	const { actions, flags } = useAgenciesDetailValidationRulesContext();
	const [isPasteOpen, setIsPasteOpen] = useState(false);
	const [pasteText, setPasteText] = useState('');
	const [hasPasteError, setHasPasteError] = useState(false);

	//
	// B. Handle actions

	const handleCopy = async () => {
		const rules = form.getValues('plans.validation_rules') ?? [];
		try {
			await navigator.clipboard.writeText(JSON.stringify(rules, null, 2));
			useToast.success({ message: t('copy_success') });
		} catch {
			useToast.error({ message: t('copy_error') });
		}
	};

	const handleOpenPaste = () => {
		setPasteText('');
		setHasPasteError(false);
		setIsPasteOpen(true);
	};

	const handlePasteTextChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
		setPasteText(event.currentTarget.value);
		setHasPasteError(false);
	};

	const handlePaste = () => {
		if (!flags.can_edit) return;
		const rules = parseAgenciesDetailValidationRulesClipboard(pasteText);
		if (!rules) {
			setHasPasteError(true);
			return;
		}
		actions.replaceRules(rules);
		setIsPasteOpen(false);
	};

	//
	// C. Render components

	return (
		<>
			<Group gap="xs">
				<Button disabled={status.isLoading} icon={<IconCopy size={16} />} label={t('copy')} onClick={handleCopy} variant="secondary" />
				<Button disabled={!flags.can_edit} icon={<IconClipboard size={16} />} label={t('paste')} onClick={handleOpenPaste} variant="secondary" />
			</Group>
			<Modal onClose={() => setIsPasteOpen(false)} opened={isPasteOpen} title={t('paste')}>
				<Textarea
					description={t('paste_description')}
					error={hasPasteError && t('paste_error')}
					label={t('paste_label')}
					onChange={handlePasteTextChange}
					rows={8}
					value={pasteText}
					data-autofocus
				/>
				<Group gap="xs" justify="flex-end" mt="md">
					<Button label={t('cancel')} onClick={() => setIsPasteOpen(false)} variant="secondary" />
					<Button disabled={!flags.can_edit || !pasteText.trim()} label={t('replace')} onClick={handlePaste} />
				</Group>
			</Modal>
		</>
	);
}
