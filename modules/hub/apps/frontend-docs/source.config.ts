/* * */

import { defineConfig } from 'fumadocs-mdx/config';
import { type ElementContent } from 'hast';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import { type ShikiTransformer } from 'shiki';

export default defineConfig({
	mdxOptions: async () => {
		return {
			addLanguageClass: true,
			rehypeCodeOptions: {
				themes: {
					dark: 'github-dark',
					light: 'github-light',
				},
				transformers: [transformerEscape()],
			},
			rehypePlugins: plugins => [rehypeKatex, ...plugins],
			// useImport defaults to true: /assets/docs/* resolves via public/assets/docs → content/docs/assets
			remarkPlugins: plugins => [
				remarkMath,
				...plugins,
			],
		};
	},
});

function transformerEscape(): ShikiTransformer {
	return {
		code(hast) {
			function replace(node: ElementContent) {
				if (node.type === 'text') {
					node.value = node.value.replace('[\\!code', '[!code');
				}
				else if ('children' in node) {
					for (const child of node.children) {
						replace(child);
					}
				}
			}

			replace(hast);
			return hast;
		},
		name: '@shikijs/transformers:remove-notation-escape',
	};
}
