'use client';

import { Menu, Stack } from '@mantine/core';
import Link from 'next/link';
import { type ReactNode } from 'react';

import { Text } from '../../display/Text';

/* * */

interface MenuItemProps {
	color?: string
	description?: ReactNode
	disabled?: boolean
	href?: string
	leftSection?: ReactNode
	onClick?: () => void
	rel?: string
	rightSection?: ReactNode
	target?: string
	title: ReactNode
}

/* * */

export function MenuItem({
	color,
	description,
	disabled,
	href,
	leftSection,
	onClick,
	rel,
	rightSection,
	target,
	title,
}: MenuItemProps) {
	const itemProps = { color, disabled, leftSection, onClick, rightSection };
	const content = (
		<Stack gap={0}>
			<Text c={color} fw={700} size="sm">
				{title}
			</Text>

			{description && (
				<Text c={color} size="xs">
					{description}
				</Text>
			)}
		</Stack>
	);

	if (!href) return <Menu.Item {...itemProps}>{content}</Menu.Item>;

	return (
		<Menu.Item {...itemProps} component={Link} href={href} rel={rel} target={target}>
			{content}
		</Menu.Item>
	);
}
