/* * */

import { ASSET_ENDPOINT, UPLOAD_ENDPOINT } from '@fumadocs-editor/core/sync';
import { defineConfig } from '@fumadocs-editor/studio';

/* * */

function assetName(src: string) {
	return src
		.replace(/^\/assets\//, '')
		.replace(/^\.\/assets\//, '')
		.replace(/^assets\//, '');
}

export default defineConfig({
	media: {
		resolve(src) {
			if (/^[a-z]+:/i.test(src)) return src;
			// Studio serves <root>/assets; that path is a symlink to public/assets.
			return `${ASSET_ENDPOINT}/assets/${assetName(src)}`;
		},
		async upload(file) {
			const res = await fetch(UPLOAD_ENDPOINT, {
				body: file,
				headers: { 'x-filename': encodeURIComponent(file.name) },
				method: 'POST',
			});
			if (!res.ok) throw new Error(`upload failed: ${res.status}`);
			const { src } = (await res.json()) as { src: string };
			// Absolute path so Next can import from public/assets.
			return `/assets/${assetName(src)}`;
		},
	},
	root: 'content/docs',
	syntax: { math: true },
});
