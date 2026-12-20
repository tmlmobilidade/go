/* * */

import { docsLlms } from '@/lib/source';

/* * */

export const revalidate = false;

// Paths outside `docsLlms.files()` are 404s, so those responses are not cached.
export const dynamicParams = false;

/* * */

export const GET = async (_request: Request, { params }: { params: Promise<{ path: string[] }> }) => {
	const { path } = await params;
	const base = `/${path.join('/')}`;
	// The public URL keeps the extension. This route does not, so `/:path*.md` does not rewrite it again.
	const markdown = await docsLlms.serve(`${base}.md`);
	if (markdown) return markdown;
	const text = await docsLlms.serve(`${base}.txt`);
	if (text) return text;
	return new Response(null, { status: 404 });
};

/* * */

export async function generateStaticParams() {
	const params: { path: string[] }[] = [];
	for (const file of await docsLlms.files()) {
		// `/llms.txt` and `/llms-full.txt` have their own routes.
		if (/^\/llms(-full)?\.txt$/.test(file)) continue;
		const bare = decodeURI(file).replace(/\.(md|txt)$/, '').slice(1);
		params.push({ path: bare.split('/') });
	}
	return params;
}
