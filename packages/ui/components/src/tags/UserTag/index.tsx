'use client';

import { type SimplifiedUser } from '@tmlmobilidade/go-types-core';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import { useMemo } from 'react';

import { Inline } from '../../text/Inline';
import { Tag } from '../Tag';
import { UserTagCard } from '../UserTagCard';

/* * */

interface UserTagProps {
	showFullName?: boolean
	simplifiedUserData?: SimplifiedUser
	userId?: string
	variant?: 'inline' | 'tag'
}

/* * */

export function UserTag({ showFullName = true, simplifiedUserData, userId, variant = 'tag' }: UserTagProps) {
	//

	//
	// B. Transform data

	const displayName = useMemo(() => {
		if (!simplifiedUserData?.first_name) return '• • •';
		if (!showFullName) return simplifiedUserData.first_name;
		const fullName = `${simplifiedUserData.first_name} ${simplifiedUserData.last_name}`;
		return fullName.trim();
	}, [simplifiedUserData, showFullName]);

	//
	// C. Render components

	if (userId === 'system') {
		return (
			<UserTagCard
				fullName="Plataforma GO"
				organizationName="Sistema"
				seenLastAt={Dates.now('Europe/Lisbon').unix_milliseconds}
			>
				<Inline dotted>GO</Inline>
			</UserTagCard>
		);
	}

	if (variant === 'inline') {
		return (
			<UserTagCard
				fullName={displayName}
				organizationName={simplifiedUserData?.organization_name || '-'}
				seenLastAt={simplifiedUserData?.seen_last_at}
			>
				<Inline dotted>{displayName}</Inline>
			</UserTagCard>
		);
	}

	return (
		<UserTagCard
			fullName={displayName}
			organizationName={simplifiedUserData?.organization_name || '-'}
			seenLastAt={simplifiedUserData?.seen_last_at}
		>
			<Tag
				label={displayName}
				variant="secondary"
			/>
		</UserTagCard>
	);
}
