/* * */

import { ASSET_ENDPOINT, UPLOAD_ENDPOINT } from '@fumadocs-editor/core/sync';
import { defineConfig } from '@fumadocs-editor/studio';

/* * */

export default defineConfig({
	media: {
		resolve(src) {
			if (/^[a-z]+:/i.test(src)) return src;
			// Document URLs are /files/<name>; Studio serves uploads from <root>/assets.
			const name = src
				.replace(/^\/files\//, '')
				.replace(/^\.\/assets\//, '')
				.replace(/^assets\//, '');
			return `${ASSET_ENDPOINT}/assets/${name}`;
		},
		async upload(file) {
			const res = await fetch(UPLOAD_ENDPOINT, {
				body: file,
				headers: { 'x-filename': encodeURIComponent(file.name) },
				method: 'POST',
			});
			if (!res.ok) throw new Error(`upload failed: ${res.status}`);
			const { src } = (await res.json()) as { src: string };
			// Studio always returns ./assets/<name>; rewrite to the public URL shape.
			const name = src.replace(/^\.\/assets\//, '');
			return `/files/${name}`;
		},
	},
	root: 'content/docs',
	syntax: { math: true },
});
