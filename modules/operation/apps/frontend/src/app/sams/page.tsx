'use client';

/* * */

import { Surface } from '@tmlmobilidade/go-ui-components';
import { NoDataLabel } from '@tmlmobilidade/ui';

/* * */

export default function Page() {
	return (
		<Surface align="center" justify="center" variant="transparent">
			<NoDataLabel text="Selecione um SAM na lista." />
		</Surface>
	);
}
