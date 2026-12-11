/* * */

import pjson from '#/package.json';
import { i18nResourceKeysEn, i18nResourceKeysEs, i18nResourceKeysPt } from '@/i18n/resources';
import { getPageMetadata } from '@tmlmobilidade/go-ui-utils';
import { BaseProvider } from '@tmlmobilidade/ui';
import { type PropsWithChildren } from 'react';

import '@/styles/reset.css';
import '@/styles/videowall/color.css';

/* * */

export const metadata = getPageMetadata();

/* * */

export default function RootLayout({ children }: PropsWithChildren) {
	return (
		<BaseProvider i18n={{ en: i18nResourceKeysEn, es: i18nResourceKeysEs, pt: i18nResourceKeysPt }} version={pjson.version}>
			{children}
		</BaseProvider>
	);
}
