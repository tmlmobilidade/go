/* * */

import { getMDXComponents } from '@/lib/mdx-components';
import { source } from '@/lib/source';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { notFound } from 'next/navigation';

/* * */

export async function generateMetadata(props: { params: Promise<{ slug?: string[] }> }) {
	const params = await props.params;
	const page = source.getPage(params.slug);
	if (!page) notFound();
	return {
		description: page.data.description,
		title: page.data.title,
	};
}

/* * */

export async function generateStaticParams() {
	return source.generateParams();
}

/* * */

export default async function Page(props: { params: Promise<{ slug?: string[] }> }) {
	//

	//
	// A. Setup variables

	const params = await props.params;

	const page = source.getPage(params.slug);

	if (!page) notFound();

	const { body: MDX, toc } = await page.data.load();

	//
	// C. Render components

	return (
		<DocsPage toc={toc}>
			<div>
				<DocsTitle>{page.data.title}</DocsTitle>
				<DocsDescription className="text-md mb-4">{page.data.description}</DocsDescription>
			</div>
			<DocsBody>
				<MDX components={getMDXComponents({
					a: createRelativeLink(source, page),
				})}
				/>
			</DocsBody>
		</DocsPage>
	);
}
