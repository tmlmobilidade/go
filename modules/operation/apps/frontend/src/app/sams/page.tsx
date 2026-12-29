'use client';

/* * */

import { NoDataLabel } from '@tmlmobilidade/ui';
import { Surface } from '@tmlmobilidade/go-ui-components';

/* * */

export default function Page() {
	return (
		<Surface align="center" justify="center" variant="transparent">
			<NoDataLabel text="Selecione um SAM na lista." />
		</Surface>
	);
}
