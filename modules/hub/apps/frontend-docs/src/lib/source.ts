/* * */

import { type InferPageType, llms, loader } from 'fumadocs-core/source';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { defineDocs } from 'fumadocs-mdx/macro';

/* * */

const content = defineDocs({
	dir: 'content/docs',
	docs: {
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
	source: content.toFumadocsSource(),
});

export const docsLlms = llms(source, {
	renderPage: async page => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`,
});

/* * */

export function getPageImage(page: InferPageType<typeof source>) {
	const segments = [...page.slugs, 'image.png'];
	return {
		segments,
		url: `/og/reference/${segments.join('/')}`,
	};
}

export type Page = InferPageType<typeof source>;
