'use client';

/* * */

import { ShapeEditorStopSelectOption } from '@/components/patterns/shape/shape-editor/ShapeEditorStopSelectOption';
import { IconArrowBarToDown, IconArrowBarUp, IconClock } from '@tabler/icons-react';
import { PatternsDetailPathItem } from '@tmlmobilidade/go-offer-pckg-types';
import { DeleteButton, Section, Tag } from '@tmlmobilidade/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import styles from './styles.module.css';

import { useShapeEditorContext } from '../ShapeEditor.context';

/* * */

export function ShapeEditorStopsItem({ pathItem, rowIndex }: { pathItem: PatternsDetailPathItem, rowIndex: number }) {
	//

	//
	// A. Setup variables

	const { t } = useTranslation();
	const shapeEditorContext = useShapeEditorContext();

	const stopItem = shapeEditorContext.data.path[rowIndex];

	const stopForDisplay = useMemo(() => {
		if (!pathItem.stop) return null;
		return {
			_id: pathItem.stop._id,
			flags: pathItem.stop.flags ?? [],
			location: pathItem.stop.location,
			name: pathItem.stop.name,
		};
	}, [pathItem.stop]);

	//
	// B. Handle actions

	const handleDelete = () => {
		shapeEditorContext.actions.removeStop(rowIndex);
	};

	const handleToogle = (field: 'allow_drop_off' | 'allow_pickup' | 'timepoint') => {
		const currentValue = stopItem ? stopItem[field] : undefined;
		if (currentValue === undefined) return;

		shapeEditorContext.actions.updateStop(rowIndex, { [field]: !currentValue });
	};

	//
	// C. Render components

	return (
		<div className={styles.container}>
			<Section className={styles.content} gap="sm" padding="none">
				{stopForDisplay ? (
					<ShapeEditorStopSelectOption sequence={rowIndex + 1} showFlagStopIds={false} stop={stopForDisplay} />
				) : null}

				<div className={styles.footer}>
					<Section flexDirection="row" flexWrap="wrap" gap="sm" padding="none">
						<Tag icon={<IconClock />} onClick={() => handleToogle('timepoint')} tooltip={t(stopItem?.timepoint ? 'patterns:shape.ShapeEditorStopsItem.timepoint_yes' : 'patterns:shape.ShapeEditorStopsItem.timepoint_no')} variant={stopItem?.timepoint ? 'muted' : 'danger'} />
						<Tag icon={<IconArrowBarToDown />} onClick={() => handleToogle('allow_pickup')} tooltip={t(stopItem?.allow_pickup ? 'patterns:shape.ShapeEditorStopsItem.pickup_yes' : 'patterns:shape.ShapeEditorStopsItem.pickup_no')} variant={stopItem?.allow_pickup ? 'muted' : 'danger'} />
						<Tag icon={<IconArrowBarUp />} onClick={() => handleToogle('allow_drop_off')} tooltip={t(stopItem?.allow_drop_off ? 'patterns:shape.ShapeEditorStopsItem.drop_off_yes' : 'patterns:shape.ShapeEditorStopsItem.drop_off_no')} variant={stopItem?.allow_drop_off ? 'muted' : 'danger'} />
					</Section>

					<DeleteButton onDelete={handleDelete} />
				</div>
			</Section>
		</div>
	);
}