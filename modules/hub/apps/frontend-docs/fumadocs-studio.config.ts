import { ASSET_ENDPOINT, UPLOAD_ENDPOINT } from '@fumadocs-editor/core/sync';
import { defineConfig } from '@fumadocs-editor/studio';

export default defineConfig({
	media: {
		async upload(file) {
			const res = await fetch(UPLOAD_ENDPOINT, {
				body: file,
				headers: { 'x-filename': encodeURIComponent(file.name) },
				method: 'POST',
			});
			if (!res.ok) throw new Error(`upload failed: ${res.status}`);
			const { src } = (await res.json()) as { src: string };
			// Studio stores under <root>/assets and returns ./assets/<name>.
			// Rewrite to a site-absolute path Next can import from public/.
			const name = src.replace(/^\.\/assets\//, '');
			return `/assets/docs/${name}`;
		},
		resolve(src) {
			if (/^[a-z]+:/i.test(src)) return src;
			const name = src
				.replace(/^\/assets\/docs\//, '')
				.replace(/^\.\/assets\//, '')
				.replace(/^assets\//, '');
			return `${ASSET_ENDPOINT}/assets/${name}`;
		},
	},
	root: 'content/docs',
	syntax: { math: true },
});
