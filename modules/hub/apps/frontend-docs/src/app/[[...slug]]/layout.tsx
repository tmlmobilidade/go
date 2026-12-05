/* * */

import { GoLogo } from '@/components/GoLogo';
import { source } from '@/lib/source';
import { PAGE_ROUTES } from '@tmlmobilidade/consts';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { type PropsWithChildren } from 'react';

/* * */

export default function Layout({ children }: PropsWithChildren) {
	return (
		<DocsLayout
			githubUrl="https://github.com/tmlmobilidade/go"
			nav={{ title: <GoLogo />, url: PAGE_ROUTES.root.BASE }}
			themeSwitch={{ mode: 'light-dark-system' }}
			tree={source.getPageTree()}
		>
			{children}
		</DocsLayout>
	);
}
