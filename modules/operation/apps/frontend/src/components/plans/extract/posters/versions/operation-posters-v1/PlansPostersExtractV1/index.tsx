'use client';

import { Divider } from '@tmlmobilidade/ui';

import { PlansPostersExtractV1Footer } from '../PlansPostersExtractV1Footer';
import { PlansPostersExtractV1FormContextProvider } from '../PlansPostersExtractV1Form.context';
import { PlansPostersExtractV1Properties } from '../PlansPostersExtractV1Properties';

/* * */

export function PlansPostersExtractV1() {
	return (
		<PlansPostersExtractV1FormContextProvider>
			<PlansPostersExtractV1Properties />
			<Divider />
			<PlansPostersExtractV1Footer />
		</PlansPostersExtractV1FormContextProvider>
	);
}
