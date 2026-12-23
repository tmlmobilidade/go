import { marked } from 'marked';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { parse } from 'yaml';

function directories(parent) {
	return readdirSync(parent, { withFileTypes: true })
		.filter(entry => entry.isDirectory() && !entry.name.startsWith('.'))
		.map(entry => join(parent, entry.name));
}

function metadata(text) {
	const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
	if (!match) throw new Error('Missing YAML frontmatter');
	const data = parse(match[1]);
	const allowed = ['name', 'description', 'license', 'allowed-tools', 'metadata'];
	const unsupported = Object.keys(data ?? {}).filter(key => !allowed.includes(key));
	if (unsupported.length) throw new Error('Unsupported skill fields: ' + unsupported.join(', '));
	if (typeof data?.name !== 'string' || data.name.length > 64 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.name)) {
		throw new Error('Expected a lowercase hyphenated skill name (up to 64 characters)');
	}
	if (typeof data.description !== 'string' || !data.description.trim() || data.description.length > 1024 || /[<>]/.test(data.description)) {
		throw new Error('Expected a non-empty description (up to 1024 characters, no angle brackets)');
	}
	const body = text.slice(match[0].length);
	if (!body.trim()) throw new Error('Missing skill instructions');
	return { body, name: data.name };
}

export function checkGuidance(root) {
	const errors = [];
	const names = new Map();
	const indexed = new Map();
	const read = file => readFileSync(file, 'utf8');
	const label = file => relative(root, file);
	const guide = join(root, 'AGENTS.md');
	const skills = directories(join(root, '.agents/skills'));
	const modules = directories(join(root, 'modules'));
	const documents = new Set([guide, ...modules.map(dir => join(dir, 'AGENTS.md'))]);

	for (const section of ['skills', 'rules', 'workflows', 'context']) {
		const dir = join(root, '.agents', section);
		for (const file of readdirSync(dir, { recursive: true })) {
			if (file.endsWith('.md')) documents.add(join(dir, file));
		}
	}

	for (const dir of skills) {
		const file = join(dir, 'SKILL.md');
		documents.add(file);
		const config = join(dir, 'agents/openai.yaml');
		if (existsSync(config)) {
			try {
				const settings = parse(read(config));
				const implicit = settings?.policy?.allow_implicit_invocation;
				if (!settings || typeof settings !== 'object' || Array.isArray(settings) || (implicit !== undefined && typeof implicit !== 'boolean')) {
					throw new Error('Expected a YAML mapping and a boolean invocation policy if present');
				}
			} catch (error) {
				errors.push(label(config) + ': ' + error.message);
			}
		}
	}

	for (const file of documents) {
		try {
			let text = read(file);
			if (!text.trim()) throw new Error('Empty guide');
			if (file.endsWith('SKILL.md')) {
				const { body, name } = metadata(text);
				if (names.has(name)) throw new Error('Duplicate skill name ' + name + ' in ' + label(names.get(name)));
				names.set(name, file);
				text = body;
			}
			marked.walkTokens(marked.lexer(text), (token) => {
				if (token.type !== 'link' && token.type !== 'image') return;
				// Site-relative URLs in MDX templates are resolved by the documentation site.
				if (/^(?:[a-z][\w+.-]*:|\/)/i.test(token.href)) return;
				const [path, anchor] = token.href.split('#');
				const target = path ? resolve(dirname(file), decodeURIComponent(path.split('?')[0])) : file;
				if (file === guide) indexed.set(target, token.text);
				if (relative(root, target).startsWith('..') || !existsSync(target)) {
					errors.push(label(file) + ': broken local link ' + token.href);
				} else if (anchor && target.endsWith('.md') && statSync(target).isFile()) {
					const headings = marked.lexer(read(target)).filter(t => t.type === 'heading');
					const slug = heading => heading.text.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-');
					if (!headings.some(heading => slug(heading) === decodeURIComponent(anchor))) {
						errors.push(label(file) + ': missing heading ' + token.href);
					}
				}
			});
		} catch (error) {
			errors.push(label(file) + ': ' + error.message);
		}
	}
	for (const [name, file] of names) {
		if (indexed.get(file) !== name) errors.push('AGENTS.md: link ' + label(file) + ' using its skill name ' + name);
	}
	if (!names.size) errors.push('No skills found');
	return { errors, modules: modules.length, skills: names.size };
}

if (import.meta.main) {
	const { errors, modules, skills } = checkGuidance(process.cwd());
	for (const error of errors) process.stderr.write(error + '\n');
	process.stdout.write(`Agent guidance: ${skills} skills, ${modules} modules, ${errors.length} errors.\n`);
	if (errors.length) process.exitCode = 1;
}
