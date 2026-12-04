/* * */

import '@/styles/font.css';
import '@/styles/color.css';
import '@/styles/global.css';
import 'katex/dist/katex.css';

/* * */

import DefaultSearchDialog from '@/components/mdx/search';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { type Metadata } from 'next';
import { type PropsWithChildren } from 'react';

/* * */

export const metadata: Metadata = {
	description: 'APIs, links, guias e recursos para a rede de transportes públicos da Área Metropolitana de Lisboa.',
	title: 'TML | GO',
};

/* * */

export default function Layout({ children }: PropsWithChildren) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body className="flex flex-col min-h-screen">
				<RootProvider search={{ SearchDialog: DefaultSearchDialog }}>
					{children}
				</RootProvider>
			</body>
		</html>
	);
}
