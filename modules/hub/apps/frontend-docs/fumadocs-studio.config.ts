/* * */

import { UPLOAD_ENDPOINT } from '@fumadocs-editor/core/sync';
import { defineConfig } from '@fumadocs-editor/studio';

/* * */

function fileName(src: string) {
	return src
		.replace(/^\/files\//, '')
		.replace(/^\.\/(?:assets|files)\//, '')
		.replace(/^(?:assets|files)\//, '');
}

export default defineConfig({
	media: {
		resolve(src) {
			if (/^[a-z]+:/i.test(src)) return src;
			// Studio Vite root is its own package, so /files/* is not public/.
			// /@fs serves this app's public/files directly (no custom server).
			const url = new URL(fileName(src), new URL('./public/files/', import.meta.url));
			return `/@fs${url.pathname}`;
		},
		async upload(file) {
			const res = await fetch(UPLOAD_ENDPOINT, {
				body: file,
				headers: { 'x-filename': encodeURIComponent(file.name) },
				method: 'POST',
			});
			if (!res.ok) throw new Error(`upload failed: ${res.status}`);
			const { src } = (await res.json()) as { src: string };
			// Disk: content/docs/assets → public/files (symlink). MDX: /files/<name>.
			return `/files/${fileName(src)}`;
		},
	},
	root: 'content/docs',
	syntax: { math: true },
});
