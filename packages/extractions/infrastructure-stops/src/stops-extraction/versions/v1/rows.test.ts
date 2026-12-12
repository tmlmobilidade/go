/* * */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { associationsByStop, buildStopExportRows, type StopPatternLink } from './rows.js';

/* * */

const stop = {
	_id: '100001',
	flags: [{ agency_ids: ['42'], stop_id: '100001' }],
	latitude: 38.7,
	legacy_ids: ['old'],
	longitude: -9.1,
	name: 'Test Stop',
};

const link = (overrides: Partial<StopPatternLink> = {}): StopPatternLink => ({
	line_id: 'line-1',
	pattern_code: 'P1',
	pattern_headsign: 'Headsign',
	pattern_id: 'pattern-1',
	route_id: 'route-1',
	stop_ids: ['100001'],
	...overrides,
});

/* * */

test('a stop with no associations exports one row with blank line, route, and pattern columns', () => {
	const [row] = buildStopExportRows(stop, []);

	assert.deepEqual(Object.keys(row ?? {}), [
		'flags',
		'legacy_ids',
		'line_code',
		'line_id',
		'line_name',
		'pattern_code',
		'pattern_headsign',
		'pattern_id',
		'route_code',
		'route_id',
		'route_name',
		'stop_code',
		'stop_id',
		'stop_lat',
		'stop_lon',
		'stop_name',
	]);
	assert.equal(row?.stop_id, '100001');
	assert.equal(row?.stop_name, 'Test Stop');
	assert.equal(row?.flags, '42:100001');
	assert.equal(row?.legacy_ids, 'old');
	assert.equal(row?.line_id, '');
	assert.equal(row?.line_code, '');
	assert.equal(row?.line_name, '');
	assert.equal(row?.route_id, '');
	assert.equal(row?.route_code, '');
	assert.equal(row?.route_name, '');
	assert.equal(row?.pattern_id, '');
	assert.equal(row?.pattern_code, '');
	assert.equal(row?.pattern_headsign, '');
});

test('each associated pattern is its own row and a repeated stop visit stays one row', () => {
	const grouped = associationsByStop([
		link({ stop_ids: ['100001', '100001'] }),
		link({ pattern_code: 'P2', pattern_id: 'pattern-2', route_id: 'route-2' }),
	], new Map([
		['line-1', { code: '100', name: 'Line 100' }],
	]), new Map([
		['route-1', { code: '1', name: 'Base' }],
		['route-2', { code: '2', name: 'Variant' }],
	]));

	const rows = buildStopExportRows(stop, grouped.get('100001') ?? []);

	assert.deepEqual(rows.map(row => row.pattern_id), ['pattern-1', 'pattern-2']);
	assert.equal(rows[0]?.line_code, '100');
	assert.equal(rows[0]?.line_name, 'Line 100');
	assert.equal(rows[0]?.route_name, 'Base');
	assert.equal(rows[1]?.route_code, '2');
	assert.equal(rows[0]?.stop_id, rows[1]?.stop_id);
});

test('a missing line or route keeps the id and leaves the name and code blank', () => {
	const grouped = associationsByStop([link()], new Map(), new Map());
	const [row] = buildStopExportRows(stop, grouped.get('100001') ?? []);

	assert.equal(row?.line_id, 'line-1');
	assert.equal(row?.line_code, '');
	assert.equal(row?.line_name, '');
	assert.equal(row?.route_id, 'route-1');
	assert.equal(row?.route_code, '');
	assert.equal(row?.route_name, '');
	assert.equal(row?.pattern_code, 'P1');
});
