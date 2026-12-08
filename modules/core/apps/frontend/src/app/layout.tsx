/* * */

import pjson from '#/package.json';
import { i18nResourceKeysEn, i18nResourceKeysEs, i18nResourceKeysPt } from '@/i18n/resources';
import { getPageMetadata } from '@tmlmobilidade/go-ui-utils';
import { BaseProvider } from '@tmlmobilidade/ui';
import { type Metadata } from 'next';
import { type PropsWithChildren } from 'react';

/* * */

export const metadata: Metadata = getPageMetadata();

/* * */

export default async function RootLayout({ children }: PropsWithChildren) {
	return (
		<BaseProvider
			version={pjson.version}
			i18n={{
				en: i18nResourceKeysEn,
				es: i18nResourceKeysEs,
				pt: i18nResourceKeysPt,
			}}
		>
			{children}
		</BaseProvider>
	);
}
