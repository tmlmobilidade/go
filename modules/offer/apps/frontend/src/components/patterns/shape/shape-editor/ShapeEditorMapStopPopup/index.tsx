'use client';

/* * */

import { ShapeEditorStopSelectOption } from '@/components/patterns/shape/shape-editor/ShapeEditorStopSelectOption';
import { type PatternsStopListItem } from '@tmlmobilidade/go-offer-pckg-types';
import { Button, Divider, Section, Text } from '@tmlmobilidade/ui';
import { useTranslation } from 'react-i18next';

import styles from './styles.module.css';

/* * */

interface ShapeEditorMapStopPopupProps {
	canEdit: boolean
	isLoading: boolean
	mode: 'add' | 'sequence' | 'view'
	onAdd?: () => void
	onRemove?: () => void
	sequence?: number
	sequenceCount?: number
	stop: null | Pick<PatternsStopListItem, '_id' | 'flags' | 'location' | 'name'>
}

/* * */

export function ShapeEditorMapStopPopup({ canEdit, isLoading, mode, onAdd, onRemove, sequence, sequenceCount, stop }: ShapeEditorMapStopPopupProps) {
	//
	
	//
	// A. Setup variables

	const { t } = useTranslation();

	//
	// B. Render components

	if (!stop) {
		return <Text size="sm">{t('patterns:shape.ShapeEditorStopSelect.load_stop_error')}</Text>;
	}

	return (
		<div
			className={styles.popup}
			onClick={event => event.stopPropagation()}
			onKeyDown={event => event.stopPropagation()}
			role="presentation"
		>
			<Section gap="sm" padding="none">
				{mode === 'sequence' && sequence !== undefined && sequenceCount !== undefined && (
					<Text className={styles.sequence} size="xs" weight="semibold">
						{t('patterns:shape.ShapeEditorMapStopPopup.sequence_position', {
							count: sequenceCount,
							sequence,
						})}
					</Text>
				)}
				<ShapeEditorStopSelectOption stop={stop} />
				{mode !== 'view' && <Divider />}
				{mode === 'add' && (
					<Button
						disabled={!canEdit || isLoading}
						label={t('patterns:shape.ShapeEditorMapStopPopup.add_to_route')}
						loading={isLoading}
						onClick={onAdd}
						type="button"
						variant="primary"
					/>
				)}
				{mode === 'sequence' && (
					<Button
						disabled={!canEdit || isLoading}
						label={t('patterns:shape.ShapeEditorMapStopPopup.remove_from_route')}
						loading={isLoading}
						onClick={onRemove}
						type="button"
						variant="danger"
					/>
				)}
				{!canEdit && mode !== 'view' && (
					<Text className={styles.hint} size="xs">{t('patterns:shape.ShapeEditorMapStopPopup.shape_not_editable')}</Text>
				)}
			</Section>
		</div>
	);
}