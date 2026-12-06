/* * */

import { defineConfig } from '@fumadocs-editor/studio';

/* * */

const UPLOAD_PATH = '/__docs_upload';

export default defineConfig({
	media: {
		resolve(src) {
			if (/^[a-z]+:/i.test(src) || src.startsWith('/')) return src;
			return `/files/${src.replace(/^\.\//, '')}`;
		},
		async upload(file) {
			const res = await fetch(UPLOAD_PATH, {
				body: file,
				headers: { 'x-filename': encodeURIComponent(file.name) },
				method: 'POST',
			});
			if (!res.ok) throw new Error(`upload failed: ${res.status}`);
			const { src } = (await res.json()) as { src: string };
			return src;
		},
	},
	root: 'content/docs',
	server: './studio.server.ts',
	syntax: { math: true },
});
