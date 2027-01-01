'use client';

import { SegmentedControl as MantineSegmentedControl, type SegmentedControlProps as MantineSegmentedControlProps } from '@mantine/core';
import { type CSSProperties, type ReactNode } from 'react';

import styles from './styles.module.css';

/* * */

export interface SegmentedControlDataItem {
	disabled?: boolean
	label: ReactNode | string
	value: string
};

/* * */

export interface SegmentedControlProps extends Omit<MantineSegmentedControlProps, 'data' | 'value'> {

	/**
	 * The data items to be displayed in the SegmentedControl component.
	 * Use the `SegmentedControlDataItem` interface to define properties for each item.
	 */
	data?: SegmentedControlDataItem[]

	/**
	 * Optional description text displayed next to the input label treatment.
	 */
	description?: ReactNode

	/**
	 * If true, the SegmentedControl will take the full width of its container.
	 * @default false
	 */
	fullWidth?: boolean

	/**
	 * Optional label displayed above the segmented control.
	 */
	label?: ReactNode

	/**
	 * The current value of the segmented control.
	 */
	value?: null | string | undefined

}

/* * */

export function SegmentedControl({ data, description, fullWidth, label, style, value, ...props }: SegmentedControlProps) {
	const segmentedControlStyle: CSSProperties = {
		...(style as CSSProperties | undefined),
		...(fullWidth ? { width: '100%' } : {}),
	};

	return (
		<div className={styles.root} data-full-width={fullWidth}>
			{label && <p className={styles.label}>{label}</p>}
			{description && <p className={styles.description}>{description}</p>}
			<MantineSegmentedControl
				data={data ?? []}
				style={segmentedControlStyle}
				value={value ?? undefined}
				{...props}
			/>
		</div>
	);
}
