/* * */

import { source } from '@/lib/source';
import { generateOGImage } from 'fumadocs-ui/og';
import { notFound } from 'next/navigation';

/* * */

export const GET = async (_request: Request, { params }: { params: Promise<{ slug: string[] }> }) => {
	const { slug } = await params;
	if (slug.at(-1) !== 'image.png') notFound();

	const page = source.getPage(slug.slice(0, -1));
	if (!page) notFound();

	return generateOGImage({
		headers: { 'Cache-Control': 'public, max-age=3600' },
		primaryColor: '#8CB6F1',
		primaryTextColor: '#8CB6F1',
		site: 'GO Docs',
		title: page.data.title,
	});
};
