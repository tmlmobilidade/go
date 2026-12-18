/* * */

import { type InferPageType, llms, loader } from 'fumadocs-core/source';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { defineDocs } from 'fumadocs-mdx/macro';

/* * */

const docs = defineDocs({
	dir: 'content/docs',
	docs: {
		async: true,
		postprocess: {
			includeProcessedMarkdown: true,
		},
		schema: pageSchema,
	},
	meta: {
		schema: metaSchema,
	},
});

/* * */

export const source = loader({
	baseUrl: '/',
	source: docs.toFumadocsSource(),
});

export const docsLlms = llms(source, {
	renderPage: async page => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`,
});

/* * */

export function getPageImagePath(page: InferPageType<typeof source>) {
	return `/og/reference/${[...page.slugs, 'image.png'].join('/')}`;
}

export type Page = InferPageType<typeof source>;
