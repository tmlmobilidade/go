import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

import { compareBaseline, inspectArchitecture } from './check-architecture.mjs';
import { checkGuidance } from './check-skills.mjs';

function inspect(files) {
	const project = {
		'modules/one/apps/api/package.json': '{"name":"@go/one-api"}',
		'modules/one/apps/frontend/package.json': '{"name":"@go/one-frontend"}',
		'modules/one/apps/worker/package.json': '{"name":"@go/one-worker"}',
		'modules/one/packages/types/package.json': '{"name":"@go/one-types"}',
		'modules/two/packages/utils/package.json': '{"name":"@go/two-utils"}',
		'packages/types/shared/package.json': '{"name":"@go/shared"}',
		...files,
	};
	return inspectArchitecture(Object.keys(project), file => project[file]).issues;
}

test('apps can use their own module and shared libraries, including subpaths', () => {
	const issues = inspect({
		'modules/one/apps/frontend/src/view.tsx': `
			import type { Detail } from '@go/one-types';
			import { Button } from '@tmlmobilidade/ui';
			export * from '@go/shared/feature';
			// import '@mantine/core';
			const sample = "require('@go/one-api')";
			const element = <Button />;
		`,
		'modules/one/apps/job-coordinator/package.json': '{"name":"@go/job-coordinator","dependencies":{"fastify":"*"}}',
		'modules/one/packages/types/src/index.ts': 'export * from \'./list.js\';',
		'packages/ui/styles/package.json': '{"name":"@go/styles","dependencies":{"@mantine/core":"*"}}',
	});
	assert.equal(issues.size, 0);
});

test('rejects private, upward and cross-workspace relative imports, including type-only and dynamic edges', () => {
	const issues = inspect({
		'modules/one/apps/api/src/a.ts': 'export * from \'@go/two-utils/sub\';',
		'modules/one/apps/api/src/b.ts': 'type T = import(\'@go/one-worker\').View;',
		'modules/one/apps/api/src/c.ts': 'require(\'@tmlmobilidade/ui\');',
		'modules/one/apps/api/src/d.ts': 'import \'../../../packages/types/src/list.js\';',
		'modules/one/apps/frontend/src/page.tsx': 'void import(\'../../api/src/a.js\');',
		'packages/types/shared/src/index.ts': 'import type { T } from \'@go/one-types\';',
	});
	assert.deepEqual([...issues.keys()].map(key => key.split(' ')[0]).sort(), [
		'cross-module',
		'external-imports-module',
		'imports-app',
		'imports-app',
		'node-imports-ui',
		'relative-workspace-import',
	].sort());
	assert.equal(issues.get('cross-module modules/one/apps/api/src/a.ts @go/two-utils/sub'), 'modules/one/apps/api/src/a.ts:1');
});

test('local source imports stay inside src, including paths through the source alias', () => {
	const issues = inspect({
		'modules/one/apps/api/src/lib/use.ts': 'import "@/handler.js"; import "../index.js";',
		'modules/one/apps/api/src/main.ts': 'import "@/../secret.js"; import "../other.js";',
	});
	assert.equal(issues.size, 2);
	assert.ok(issues.has('escapes-src modules/one/apps/api/src/main.ts @/../secret.js'));
	assert.ok(issues.has('escapes-src modules/one/apps/api/src/main.ts ../other.js'));
});

test('checks manifest dependencies and flags a cycle spanning declarations and source', () => {
	const issues = inspect({
		'packages/types/shared/package.json': '{"name":"@go/shared","dependencies":{"@go/a":"*"},"devDependencies":{"@tmlmobilidade/types":"*"}}',
		'packages/utils/a/package.json': '{"name":"@go/a","peerDependencies":{"@go/b":"*"}}',
		'packages/utils/b/package.json': '{"name":"@go/b","optionalDependencies":{"fastify":"*"}}',
		'packages/utils/b/src/index.mjs': 'import \'@go/shared\';',
	});
	assert.equal(issues.size, 5);
	assert.ok(issues.has('direct-fastify packages/utils/b/package.json fastify'));
	assert.ok(issues.has('legacy-dependency packages/types/shared/package.json @tmlmobilidade/types'));
	assert.match(issues.get('cycle @go/a @go/b'), /@go\/a -> @go\/b -> @go\/shared -> @go\/a/);
});

test('an exception only covers the same file and specifier, and expires after cleanup', () => {
	const file = 'modules/one/apps/frontend/src/button.tsx';
	const baseline = new Set(['direct-mantine ' + file + ' @mantine/core']);
	const issues = inspect({ [file]: 'import \'@mantine/core\';' });
	assert.deepEqual(compareBaseline(issues, baseline), []);
	const extra = inspect({ [file]: 'import \'@mantine/core\'; import \'@mantine/dates\';' });
	assert.equal(compareBaseline(extra, baseline).length, 1);
	assert.match(compareBaseline(new Map(), baseline)[0], /Remove resolved exception/);
});

function guidanceFixture(t) {
	const root = mkdtempSync(join(tmpdir(), 'go-guidance-'));
	t.after(() => rmSync(root, { force: true, recursive: true }));
	function write(path, content) {
		const file = join(root, path);
		mkdirSync(dirname(file), { recursive: true });
		writeFileSync(file, content);
	}
	for (const section of ['rules', 'context', 'workflows']) mkdirSync(join(root, '.agents', section), { recursive: true });
	write('AGENTS.md', '[demo](.agents/skills/demo/SKILL.md)');
	write('modules/test/AGENTS.md', '# Test module');
	write('.agents/skills/demo/SKILL.md', '---\nname: demo\ndescription: Test fixtures\n---\n[Guide](../../../modules/test/AGENTS.md#test-module)');
	return { errors: () => checkGuidance(root).errors, write };
}

test('validates discovery and follows local paths and fragments while ignoring code samples', (t) => {
	const { errors, write } = guidanceFixture(t);
	write('.agents/context/test.md', '`[example](missing.md)`');
	assert.deepEqual(errors(), []);
	write('AGENTS.md', '[broken](.agents/skills/removed/SKILL.md)');
	write('modules/test/AGENTS.md', '# Renamed');
	const problems = errors().join('\n');
	assert.match(problems, /missing heading/);
	assert.match(problems, /broken local link/);
	assert.match(problems, /using its skill name demo/);
});

test('invalid metadata, duplicate names and missing guides fail together', (t) => {
	const { errors, write } = guidanceFixture(t);
	write('.agents/skills/another/SKILL.md', '---\nname: demo\ndescription: Another\n---\nExample');
	write('.agents/skills/broken/SKILL.md', '---\nname: broken\ndescription: []\n---\nExample');
	write('.agents/skills/demo/agents/openai.yaml', 'policy:\n  allow_implicit_invocation: "false"');
	write('modules/new/apps/api/package.json', '{}');
	const problems = errors().join('\n');
	assert.match(problems, /Duplicate skill/);
	assert.match(problems, /non-empty description/);
	assert.match(problems, /invocation policy/);
	assert.match(problems, /modules[/\\]new[/\\]AGENTS.md/);
});
