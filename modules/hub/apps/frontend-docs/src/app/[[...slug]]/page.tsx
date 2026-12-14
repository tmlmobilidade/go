/* * */

import { getMDXComponents } from '@/lib/mdx-components';
import { getPageImagePath, source } from '@/lib/source';
import { getPageMetadata } from '@tmlmobilidade/go-ui-utils';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { type Metadata } from 'next';
import { notFound } from 'next/navigation';

/* * */

export async function generateMetadata(props: { params: Promise<{ slug?: string[] }> }): Promise<Metadata> {
	const params = await props.params;
	const page = source.getPage(params.slug);
	if (!page) notFound();

	const { description, title } = page.data;
	const { metadataBase, openGraph } = getPageMetadata();
	const basePath = process.env.NEXT_PUBLIC_BASE_PATH;
	const url = new URL(`${basePath}${page.url === '/' ? '' : page.url}`, metadataBase ?? undefined).href;
	const image = new URL(`${basePath}${getPageImagePath(page)}`, metadataBase ?? undefined);

	return {
		alternates: { canonical: url },
		description,
		openGraph: {
			...openGraph,
			description,
			images: [{ alt: title, url: image }],
			title,
			type: 'website',
			url,
		},
		title,
		twitter: {
			card: 'summary_large_image',
			description,
			images: [{ alt: title, url: image }],
			title,
		},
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
