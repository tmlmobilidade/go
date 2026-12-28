'use client';

import { Divider } from '@tmlmobilidade/ui';

import { PostersExtractV1Footer } from '../PostersExtractV1Footer';
import { PostersExtractV1FormContextProvider } from '../PostersExtractV1Form.context';
import { PostersExtractV1Properties } from '../PostersExtractV1Properties';

/* * */

export function PostersExtractV1() {
	return (
		<PostersExtractV1FormContextProvider>
			<PostersExtractV1Properties />
			<Divider />
			<PostersExtractV1Footer />
		</PostersExtractV1FormContextProvider>
	);
}
