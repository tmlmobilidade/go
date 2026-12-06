/* * */

import { randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineServerConfig } from '@fumadocs-editor/studio';
import { type Connect, type Plugin } from 'vite';

/* * */

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const filesDir = path.join(projectRoot, 'public/files');

const UPLOAD_PATH = '/__docs_upload';
const FILES_PREFIX = '/files/';

function sanitizeFilename(raw: string) {
	return decodeURIComponent(raw).replace(/[^\w.-]+/g, '-').replace(/^[-.]+/, '') || 'upload';
}

function docsFilesPlugin(): Plugin {
	return {
		name: 'docs-files',
		configureServer(server) {
			server.middlewares.use(async (req, res, next) => {
				try {
					if (req.method === 'POST' && req.url === UPLOAD_PATH) {
						await handleUpload(req, res);
						return;
					}
					if (req.method === 'GET' && req.url?.startsWith(FILES_PREFIX)) {
						await handleServe(req, res, next);
						return;
					}
				}
				catch (error) {
					res.statusCode = 500;
					res.end(error instanceof Error ? error.message : 'upload failed');
					return;
				}
				next();
			});
		},
	};
}

async function handleUpload(req: Connect.IncomingMessage, res: Connect.ServerResponse) {
	const chunks: Buffer[] = [];
	for await (const chunk of req) {
		chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
	}

	const original = sanitizeFilename(String(req.headers['x-filename'] ?? 'upload'));
	const name = `${Date.now().toString(36)}${randomBytes(2).toString('hex')}-${original}`;

	await fs.mkdir(filesDir, { recursive: true });
	await fs.writeFile(path.join(filesDir, name), Buffer.concat(chunks));

	res.setHeader('content-type', 'application/json');
	res.end(JSON.stringify({ src: `${FILES_PREFIX}${name}` }));
}

async function handleServe(req: Connect.IncomingMessage, res: Connect.ServerResponse, next: Connect.NextFunction) {
	const name = decodeURIComponent((req.url ?? '').slice(FILES_PREFIX.length).split('?')[0] ?? '');
	if (!name || name.includes('..') || name.includes('/') || name.includes('\\')) {
		res.statusCode = 400;
		res.end('bad path');
		return;
	}

	const file = path.join(filesDir, name);
	try {
		const data = await fs.readFile(file);
		res.setHeader('content-type', contentType(name));
		res.end(data);
	}
	catch {
		next();
	}
}

function contentType(name: string) {
	const ext = path.extname(name).toLowerCase();
	if (ext === '.png') return 'image/png';
	if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
	if (ext === '.gif') return 'image/gif';
	if (ext === '.webp') return 'image/webp';
	if (ext === '.svg') return 'image/svg+xml';
	if (ext === '.pdf') return 'application/pdf';
	if (ext === '.html') return 'text/html; charset=utf-8';
	return 'application/octet-stream';
}

/* * */

export default defineServerConfig({
	vite: {
		plugins: [docsFilesPlugin()],
	},
});
