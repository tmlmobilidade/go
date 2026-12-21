import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { validateGtfs } from '@tmlmobilidade/go-utils-gtfs-validator';

test('returns completed reports and rejects a failed feed import', async (t) => {
	const directory = await mkdtemp(join(tmpdir(), 'gtfs-validator-test-'));
	t.after(() => rm(directory, { force: true, recursive: true }));
	const path = join(directory, 'feed.zip');
	await writeFile(join(directory, 'agency.txt'), 'agency_id,agency_name\n01,Example Transit\n');
	execFileSync('zip', ['-q', path, 'agency.txt'], { cwd: directory });

	const [valid, invalid] = await Promise.all([
		validateGtfs({
			concurrency: 2,
			rules: [
				{ rule_id: 'agency_file_exists', severity: 'error' },
				{ depends_on: ['agency_file_exists'], rule_id: 'agency_name_exists', severity: 'error' },
				{ modifiers: { type: 'string', value: 'Example Transit' }, rule_id: 'agency_name_valid', severity: 'error' },
			],
			source: { path },
		}),
		validateGtfs({
			rules: [
				{ rule_id: 'agency_file_exists', severity: 'forbidden' },
				{ modifiers: { type: 'string', value: 'Other Transit' }, rule_id: 'agency_name_valid', severity: 'info' },
				{
					modifiers: { type: 'compare', values: [{ key: '01', value: 'Other Transit' }] },
					rule_id: 'agency_id_matched_with_agency_name',
					severity: 'warning',
				},
			],
			source: { path },
		}),
	]);

	assert.deepEqual(valid, { results: [], totals: { errors: 0, infos: 0, warnings: 0 } });
	assert.deepEqual(invalid.totals, { errors: 1, infos: 1, warnings: 1 });
	const forbidden = invalid.results.find(result => result.rule_id === 'agency_file_exists');
	assert.equal(forbidden.severity, 'error');
	const forbiddenValues = { file: 'agency.txt' };
	assert.deepEqual(forbidden.description_values, forbiddenValues);
	assert.deepEqual(forbidden.messages[0], { message: 'The forbidden agency.txt file is present.', rows: [], message_values: forbiddenValues });
	const name = invalid.results.find(result => result.rule_id === 'agency_name_valid');
	assert.deepEqual(name.messages[0].rows, [2]);
	const unknown = await validateGtfs({
		rules: [
			{ rule_id: 'REMOVED_RULE', severity: 'ignore' },
			{ modifiers: { type: 'string', value: 'Other Transit' }, rule_id: 'agency_name_valid', severity: 'error' },
			{ depends_on: ['REMOVED_RULE'], rule_id: 'agency_name_exists', severity: 'error' },
		],
		source: { path },
	});
	assert.deepEqual(unknown.totals, { errors: 1, infos: 0, warnings: 1 });
	const warning = unknown.results.find(result => result.rule_id === 'removed_rule');
	assert.equal(warning.severity, 'warning');
	assert.match(warning.messages[0].message, /removed_rule/);
	assert.deepEqual(unknown.results.find(result => result.rule_id === 'agency_name_valid').messages[0].rows, [2]);
	assert.equal(unknown.results.some(result => result.rule_id === 'agency_name_exists'), false);
	const unknownOnly = await validateGtfs({
		rules: [
			{ rule_id: 'removed_rule', severity: 'error' },
			{ rule_id: 'agency_file_exists', severity: 'error' },
		],
		source: { path },
	});
	assert.deepEqual(unknownOnly.totals, { errors: 0, infos: 0, warnings: 1 });
	assert.equal(unknownOnly.results[0].rule_id, 'removed_rule');
	await assert.rejects(validateGtfs({
		rules: [{ options: [], rule_id: 'agency_name_valid', severity: 'error' }],
		source: { path },
	}), error => error.issues?.some(issue => issue.code === 'unrecognized_keys' && issue.keys.includes('options')));
	await assert.rejects(validateGtfs({
		rules: [{ rule_id: 'agency_file_exists', severity: 'error' }],
		source: { path: join(directory, 'missing.zip') },
	}), /GTFS validation failed \(2\)/);
});
