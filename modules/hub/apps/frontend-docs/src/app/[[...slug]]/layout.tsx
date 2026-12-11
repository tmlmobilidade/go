'use client';

import { GoLogo } from '@/components/GoLogo';
import { source } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { type PropsWithChildren } from 'react';

/* * */

export default function Layout({ children }: PropsWithChildren) {
	return (
		<DocsLayout
			githubUrl="https://github.com/tmlmobilidade/go"
			nav={{ children: <GoLogo /> }}
			themeSwitch={{ mode: 'light-dark-system' }}
			tree={source.getPageTree()}
		>
			{children}
		</DocsLayout>
	);
}
