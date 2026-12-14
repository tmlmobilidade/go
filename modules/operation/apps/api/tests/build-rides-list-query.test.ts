import { type ControllerRidesListFilters } from '@tmlmobilidade/go-operation-pckg-types';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, test } from 'node:test';

import { buildRidesListQuery } from '../src/endpoints/rides/utils/build-rides-list-query.js';

/* * */

const queryTemplate = readFileSync(
	resolve(import.meta.dirname, '../../../sql/rides/list-rides.sql'),
	'utf-8',
);

const baseFilters: ControllerRidesListFilters = {
	agency_ids: ['41'],
	start_time_scheduled_end: 1757980800000,
	start_time_scheduled_start: 1757894400000,
};

function assertAllPlaceholdersMatchParams(sql: string, params: Record<string, number | string>) {
	const placeholders = new Set(Array.from(sql.matchAll(/\$(\d+)/g), match => match[1]));
	const paramKeys = new Set(Object.keys(params));
	assert.deepEqual(placeholders, paramKeys);
}

/* * */

describe('rides list ticketing status filter', () => {
	test('derives ticketing_status in the SQL template from ticketing counters', () => {
		assert.match(queryTemplate, /ifNull\(passengers_observed, 0\) > 0/);
		assert.match(queryTemplate, /ifNull\(apex_validations_qty, 0\) > 0/);
		assert.match(queryTemplate, /ifNull\(apex_sales_qty, 0\) > 0/);
		assert.match(queryTemplate, /ifNull\(apex_banking_taps_qty, 0\) > 0/);
		assert.match(queryTemplate, /THEN 'has_ticketing'/);
		assert.match(queryTemplate, /ELSE 'no_ticketing'/);
		assert.match(queryTemplate, /END AS ticketing_status/);
	});

	test('filters rides with ticketing when only has_ticketing is selected', () => {
		const query = buildRidesListQuery({
			...baseFilters,
			ticketing_statuses: ['has_ticketing'],
		}, queryTemplate);

		assert.ok(query);
		assert.match(query.sql, /ticketing_status IN \(\$5\)/);
		assert.equal(query.params[5], 'has_ticketing');
		assertAllPlaceholdersMatchParams(query.sql, query.params);
	});

	test('filters rides without ticketing when only no_ticketing is selected', () => {
		const query = buildRidesListQuery({
			...baseFilters,
			ticketing_statuses: ['no_ticketing'],
		}, queryTemplate);

		assert.ok(query);
		assert.match(query.sql, /ticketing_status IN \(\$5\)/);
		assert.equal(query.params[5], 'no_ticketing');
		assertAllPlaceholdersMatchParams(query.sql, query.params);
	});

	test('allows selecting both ticketing statuses', () => {
		const query = buildRidesListQuery({
			...baseFilters,
			ticketing_statuses: ['has_ticketing', 'no_ticketing'],
		}, queryTemplate);

		assert.ok(query);
		assert.match(query.sql, /ticketing_status IN \(\$5, \$6\)/);
		assert.equal(query.params[5], 'has_ticketing');
		assert.equal(query.params[6], 'no_ticketing');
		assertAllPlaceholdersMatchParams(query.sql, query.params);
	});

	test('restores unfiltered results when ticketing_statuses is cleared', () => {
		const query = buildRidesListQuery(baseFilters, queryTemplate);

		assert.ok(query);
		assert.equal(query.sql.includes('ticketing_status IN ('), false);
		assertAllPlaceholdersMatchParams(query.sql, query.params);
	});

	test('returns null when ticketing_statuses is empty and no exact-ride search is set', () => {
		const query = buildRidesListQuery({
			...baseFilters,
			ticketing_statuses: [],
		}, queryTemplate);

		assert.equal(query, null);
	});

	test('combines ticketing_statuses with other rides-list filters', () => {
		const query = buildRidesListQuery({
			...baseFilters,
			agency_ids: ['41', '42'],
			analysis_simple_three_vehicle_events_grades: ['pass', 'none'],
			driver_ids: ['d1'],
			end_delay_statuses: ['ontime'],
			operational_statuses: ['ended'],
			route_short_names: ['1001'],
			search: 'v:2001 l:1002 1001%%01',
			start_delay_statuses: ['delayed', 'none'],
			ticketing_statuses: ['has_ticketing'],
			vehicle_ids: ['1000'],
		}, queryTemplate);

		assert.ok(query);
		assert.equal(query.exactRideSearch, null);
		assert.match(query.sql, /agency_id IN \(\$4, \$5\)/);
		assert.match(query.sql, /route_short_name IN \(\$6, \$7\)/);
		assert.match(query.sql, /hasAny\(driver_ids, \[\$8\]\)/);
		assert.match(query.sql, /hasAny\(vehicle_ids, \[\$9, \$10\]\)/);
		assert.match(query.sql, /operational_status IN \(\$11\)/);
		assert.match(query.sql, /ticketing_status IN \(\$12\)/);
		assert.equal(query.params[12], 'has_ticketing');
		assert.match(query.sql, /start_delay_status IN \(\$13\)/);
		assert.match(query.sql, /start_delay_status IS NULL/);
		assert.match(query.sql, /end_delay_status IN \(\$14\)/);
		assert.match(query.sql, /analysis_simple_three_vehicle_events_grade IN \(\$15\)/);
		assert.match(query.sql, /match\(trip_id, \$16\)/);
		assert.equal(query.sql.includes('_id = $3'), false);
		assertAllPlaceholdersMatchParams(query.sql, query.params);
	});

	test('preserves exact-ride search bypass with ticketing_statuses active or empty', () => {
		const activeQuery = buildRidesListQuery({
			...baseFilters,
			search: 'ride-123',
			ticketing_statuses: ['has_ticketing'],
		}, queryTemplate);

		assert.ok(activeQuery);
		assert.equal(activeQuery.exactRideSearch, 'ride-123');
		assert.equal(activeQuery.params[3], 'ride-123');
		assert.match(activeQuery.sql, /_id = \$3\s+OR\s+\([\s\S]*ticketing_status IN \(\$5\)/);
		assertAllPlaceholdersMatchParams(activeQuery.sql, activeQuery.params);

		const emptyQuery = buildRidesListQuery({
			...baseFilters,
			search: 'ride-123',
			ticketing_statuses: [],
		}, queryTemplate);

		assert.ok(emptyQuery);
		assert.equal(emptyQuery.exactRideSearch, 'ride-123');
		assert.match(emptyQuery.sql, /AND 1 = 0/);
		assert.match(emptyQuery.sql, /WHERE\s+_id = \$3/);
		assertAllPlaceholdersMatchParams(emptyQuery.sql, emptyQuery.params);
	});
});

describe('rides list daily departure time filter', () => {
	const localTime = 'formatDateTime(fromUnixTimestamp64Milli(toInt64(start_time_scheduled)), \'%H:%i\', if(empty(timezone), \'Europe/Lisbon\', timezone))';

	test('leaves the query unchanged when no departure time is set', () => {
		const query = buildRidesListQuery(baseFilters, queryTemplate);

		assert.ok(query);
		assert.equal(query.sql.includes('formatDateTime'), false);
		assertAllPlaceholdersMatchParams(query.sql, query.params);
	});

	test('keeps rides at or after a start time on each day', () => {
		const query = buildRidesListQuery({
			...baseFilters,
			departure_time_start: '09:00',
		}, queryTemplate);

		assert.ok(query);
		assert.match(query.sql, new RegExp(`${localTime.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} >= \\$5`));
		assert.equal(query.params[5], '09:00');
		assertAllPlaceholdersMatchParams(query.sql, query.params);
	});

	test('keeps rides at or before an end time on each day', () => {
		const query = buildRidesListQuery({
			...baseFilters,
			departure_time_end: '11:00',
		}, queryTemplate);

		assert.ok(query);
		assert.match(query.sql, new RegExp(`${localTime.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} <= \\$5`));
		assert.equal(query.params[5], '11:00');
		assertAllPlaceholdersMatchParams(query.sql, query.params);
	});

	test('keeps rides between both times, inclusive', () => {
		const query = buildRidesListQuery({
			...baseFilters,
			departure_time_end: '11:00',
			departure_time_start: '09:00',
		}, queryTemplate);

		assert.ok(query);
		assert.match(query.sql, /%H:%i.*>= \$5/);
		assert.match(query.sql, /%H:%i.*<= \$6/);
		assert.equal(query.params[5], '09:00');
		assert.equal(query.params[6], '11:00');
		assertAllPlaceholdersMatchParams(query.sql, query.params);
	});
});
