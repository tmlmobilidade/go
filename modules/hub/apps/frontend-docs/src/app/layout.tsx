/* * */

import { getPageMetadata } from '@tmlmobilidade/go-ui-utils';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { type PropsWithChildren } from 'react';

import 'katex/dist/katex.css';
import '@/styles/imports.css';
import '@/styles/overrides.css';
import '@tmlmobilidade/go-ui-styles/colors';
import '@tmlmobilidade/go-ui-styles/fonts';

/* * */

export const metadata = getPageMetadata();

/* * */

export default function Layout({ children }: PropsWithChildren) {
	return (
		<html suppressHydrationWarning>
			<body>
				<RootProvider>
					{children}
				</RootProvider>
			</body>
		</html>
	);
}
