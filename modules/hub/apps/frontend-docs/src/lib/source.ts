/* * */

import { type InferPageType, llms, loader } from 'fumadocs-core/source';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { defineCollections, defineDocs } from 'fumadocs-mdx/macro';
import { z } from 'zod';

/* * */

const reference = defineDocs({
	dir: 'docs/reference',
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

const lab = defineCollections({
	async: true,
	dir: 'docs/lab',
	schema: pageSchema.extend({
		author: z.string(),
		cover: z.string(),
		date: z.iso.date().or(z.date()),
		published: z.boolean().default(false),
		tags: z.array(z.string()),
	}),
	type: 'doc',
});

/* * */

export const sourceReference = loader({
	baseUrl: '/',
	source: reference.toFumadocsSource(),
});

export const sourceLab = loader({
	baseUrl: '/lab',
	source: lab.toFumadocsSource(),
});

export const docsLlms = llms(sourceReference, {
	renderPage: async page => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`,
});

/* * */

export function getPageImage(page: InferPageType<typeof sourceReference>) {
	const segments = [...page.slugs, 'image.png'];
	return {
		segments,
		url: `/og/reference/${segments.join('/')}`,
	};
}

export type Page = InferPageType<typeof sourceReference>;
