/* * */

/* * */
import { Label } from '@tmlmobilidade/go-ui-components';
import { type PropsWithChildren } from 'react';

import { Toolbar } from '../../../layout';

/* * */

interface FiltersBarProps {
	label?: string
}

/* * */

export function FiltersBar({ children, label = 'Filtrar por' }: PropsWithChildren<FiltersBarProps>) {
	return (
		<Toolbar>
			<Label size="sm" caps singleLine>{label}</Label>
			{children}
		</Toolbar>
	);
}
