/* * */

import '@/styles/global.css';
import 'fumadocs-ui/css/style.css';
import 'katex/dist/katex.css';

/* * */

import { baseOptions } from '@/lib/layout.shared';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { type PropsWithChildren } from 'react';

/* * */

export default function Layout({ children }: PropsWithChildren) {
	return (
		<HomeLayout {...baseOptions()}>
			{children}
		</HomeLayout>
	);
}
