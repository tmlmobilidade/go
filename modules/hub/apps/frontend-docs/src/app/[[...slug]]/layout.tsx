/* * */

import '@/styles/global.css';
import 'fumadocs-ui/css/style.css';
import 'katex/dist/katex.css';

/* * */

import { baseOptions } from '@/lib/layout.shared';
import { sourceReference } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/notebook';
import { type PropsWithChildren } from 'react';

/* * */

export default function Layout({ children }: PropsWithChildren) {
	return (
		<DocsLayout
			{...baseOptions()}
			// sidebar={{ className: 'w-auto' }}
			tree={sourceReference.getPageTree()}
		>
			{children}
		</DocsLayout>
	);
}
