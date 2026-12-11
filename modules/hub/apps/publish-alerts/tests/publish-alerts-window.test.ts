import assert from 'node:assert/strict';
import { after, it, mock } from 'node:test';

import { type Alert } from '@tmlmobilidade/go-types-operation';
import { type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';

const NOW = 1_750_010_000_000 as UnixMilliseconds;

const alertsFixture: Alert[] = [
	{
		_id: 'future-start',
		active_period_end_date: (NOW + 20_000) as UnixMilliseconds,
		active_period_start_date: NOW,
		agency_id: 'cm',
		auto_texts: false,
		cause: 'CONSTRUCTION',
		coordinates: null,
		created_at: NOW,
		created_by: 'u1',
		description: 'Future alert',
		effect: 'DETOUR',
		external_id: null,
		file_id: null,
		info_url: null,
		is_locked: false,
		municipality_ids: [],
		publish_end_date: (NOW + 10_000) as UnixMilliseconds,
		publish_start_date: (NOW + 1_000) as UnixMilliseconds,
		publish_status: 'published',
		reference_type: 'agency',
		references: [{ child_ids: [], parent_id: 'cm' }],
		title: 'Future alert',
		updated_at: NOW,
		updated_by: 'u1',
		user_instructions: '',
	},
	{
		_id: 'active-bounded',
		active_period_end_date: (NOW + 20_000) as UnixMilliseconds,
		active_period_start_date: NOW,
		agency_id: 'cm',
		auto_texts: false,
		cause: 'CONSTRUCTION',
		coordinates: null,
		created_at: NOW,
		created_by: 'u1',
		description: 'Active bounded alert',
		effect: 'DETOUR',
		external_id: null,
		file_id: null,
		info_url: null,
		is_locked: false,
		municipality_ids: [],
		publish_end_date: (NOW + 10_000) as UnixMilliseconds,
		publish_start_date: NOW,
		publish_status: 'published',
		reference_type: 'agency',
		references: [{ child_ids: [], parent_id: 'cm' }],
		title: 'Active bounded alert',
		updated_at: NOW,
		updated_by: 'u1',
		user_instructions: '',
	},
	{
		_id: 'active-open-ended',
		active_period_end_date: (NOW + 20_000) as UnixMilliseconds,
		active_period_start_date: NOW,
		agency_id: 'cm',
		auto_texts: false,
		cause: 'CONSTRUCTION',
		coordinates: null,
		created_at: NOW,
		created_by: 'u1',
		description: 'Open-ended alert',
		effect: 'DETOUR',
		external_id: null,
		file_id: null,
		info_url: null,
		is_locked: false,
		municipality_ids: [],
		publish_end_date: null,
		publish_start_date: (NOW - 5_000) as UnixMilliseconds,
		publish_status: 'published',
		reference_type: 'agency',
		references: [{ child_ids: [], parent_id: 'cm' }],
		title: 'Open-ended alert',
		updated_at: NOW,
		updated_by: 'u1',
		user_instructions: '',
	},
	{
		_id: 'active-immediate-start',
		active_period_end_date: (NOW + 20_000) as UnixMilliseconds,
		active_period_start_date: NOW,
		agency_id: 'cm',
		auto_texts: false,
		cause: 'CONSTRUCTION',
		coordinates: null,
		created_at: NOW,
		created_by: 'u1',
		description: 'Immediate-start alert',
		effect: 'DETOUR',
		external_id: null,
		file_id: null,
		info_url: null,
		is_locked: false,
		municipality_ids: [],
		publish_end_date: (NOW + 5_000) as UnixMilliseconds,
		publish_start_date: null,
		publish_status: 'published',
		reference_type: 'agency',
		references: [{ child_ids: [], parent_id: 'cm' }],
		title: 'Immediate-start alert',
		updated_at: NOW,
		updated_by: 'u1',
		user_instructions: '',
	},
	{
		_id: 'expired-exact',
		active_period_end_date: (NOW + 20_000) as UnixMilliseconds,
		active_period_start_date: NOW,
		agency_id: 'cm',
		auto_texts: false,
		cause: 'CONSTRUCTION',
		coordinates: null,
		created_at: NOW,
		created_by: 'u1',
		description: 'Expired exact alert',
		effect: 'DETOUR',
		external_id: null,
		file_id: null,
		info_url: null,
		is_locked: false,
		municipality_ids: [],
		publish_end_date: NOW,
		publish_start_date: (NOW - 5_000) as UnixMilliseconds,
		publish_status: 'published',
		reference_type: 'agency',
		references: [{ child_ids: [], parent_id: 'cm' }],
		title: 'Expired exact alert',
		updated_at: NOW,
		updated_by: 'u1',
		user_instructions: '',
	},
	{
		_id: 'expired-past',
		active_period_end_date: (NOW + 20_000) as UnixMilliseconds,
		active_period_start_date: NOW,
		agency_id: 'cm',
		auto_texts: false,
		cause: 'CONSTRUCTION',
		coordinates: null,
		created_at: NOW,
		created_by: 'u1',
		description: 'Expired past alert',
		effect: 'DETOUR',
		external_id: null,
		file_id: null,
		info_url: null,
		is_locked: false,
		municipality_ids: [],
		publish_end_date: (NOW - 1) as UnixMilliseconds,
		publish_start_date: (NOW - 5_000) as UnixMilliseconds,
		publish_status: 'published',
		reference_type: 'agency',
		references: [{ child_ids: [], parent_id: 'cm' }],
		title: 'Expired past alert',
		updated_at: NOW,
		updated_by: 'u1',
		user_instructions: '',
	},
	{
		_id: 'draft-alert',
		active_period_end_date: (NOW + 20_000) as UnixMilliseconds,
		active_period_start_date: NOW,
		agency_id: 'cm',
		auto_texts: false,
		cause: 'CONSTRUCTION',
		coordinates: null,
		created_at: NOW,
		created_by: 'u1',
		description: 'Draft alert',
		effect: 'DETOUR',
		external_id: null,
		file_id: null,
		info_url: null,
		is_locked: false,
		municipality_ids: [],
		publish_end_date: (NOW + 5_000) as UnixMilliseconds,
		publish_start_date: (NOW - 5_000) as UnixMilliseconds,
		publish_status: 'draft',
		reference_type: 'agency',
		references: [{ child_ids: [], parent_id: 'cm' }],
		title: 'Draft alert',
		updated_at: NOW,
		updated_by: 'u1',
		user_instructions: '',
	},
];

function matchesMongoFilter(doc: Alert, filter: Record<string, unknown>): boolean {
	for (const [key, condition] of Object.entries(filter)) {
		if (key === '$and') {
			if (!(condition as Record<string, unknown>[]).every(clause => matchesMongoFilter(doc, clause))) return false;
			continue;
		}
		if (key === '$or') {
			if (!(condition as Record<string, unknown>[]).some(clause => matchesMongoFilter(doc, clause))) return false;
			continue;
		}
		const value = (doc as Record<string, unknown>)[key];
		if (condition === null) {
			if (value !== null && value !== undefined) return false;
			continue;
		}
		if (typeof condition === 'object' && condition !== null) {
			const ops = condition as Record<string, number>;
			if ('$lte' in ops && (typeof value !== 'number' || value > ops.$lte)) return false;
			if ('$gt' in ops && (typeof value !== 'number' || value <= ops.$gt)) return false;
			if ('$gte' in ops && (typeof value !== 'number' || value < ops.$gte)) return false;
			continue;
		}
		if (value !== condition) return false;
	}
	return true;
}

const cache = new Map<string, string>();
const queries: Record<string, unknown>[] = [];

mock.module('@tmlmobilidade/go-interfaces-cachedb', {
	namedExports: {
		cacheDb: {
			set: async (key: string, value: string) => { cache.set(key, value); },
		},
	},
});

mock.module('@tmlmobilidade/go-interfaces-godb', {
	namedExports: {
		goDb: {
			core: {
				agencies: {
					findOne: async () => ({ _id: 'cm', open_data: { gtfs_agency_id: 'cm' } }),
				},
			},
			operation: {
				alerts: {
					findMany: async (filter: Record<string, unknown>) => {
						queries.push(filter);
						return alertsFixture.filter(alert => matchesMongoFilter(alert, filter));
					},
				},
			},
		},
	},
});

mock.module('@tmlmobilidade/go-providers-storage', {
	namedExports: {
		storageProvider: {
			findById: async () => null,
		},
	},
});

after(() => mock.restoreAll());

it('publishes only alerts within [publish_start_date, publish_end_date) across GTFS-RT, JSON, and RSS feeds', async () => {
	const { publishGtfsRtFeed } = await import('../src/tasks/publish-gtfs-rt-feed.js');
	const { publishJsonFeed } = await import('../src/tasks/publish-json-feed.js');
	const { publishRssFeed } = await import('../src/tasks/publish-rss-feed.js');

	await publishGtfsRtFeed('cm', NOW);
	await publishJsonFeed('cm', NOW);
	await publishRssFeed('cm', NOW);

	assert.equal(queries.length, 3);
	assert.deepEqual(queries[0], queries[1]);
	assert.deepEqual(queries[1], queries[2]);

	const expectedIds = ['active-bounded', 'active-open-ended', 'active-immediate-start'];

	const gtfsFeed = JSON.parse(cache.get('hub:v1:cm:alerts:published:gtfs')!) as { entity: { id: string }[] };
	assert.deepEqual(gtfsFeed.entity.map(e => e.id), expectedIds);

	const jsonFeed = JSON.parse(cache.get('hub:v1:cm:alerts:published:json')!) as { _id: string }[];
	assert.deepEqual(jsonFeed.map(a => a._id), expectedIds);

	const rssFeed = cache.get('hub:v1:cm:alerts:published:rss')!;
	assert.match(rssFeed, /Active bounded alert/);
	assert.match(rssFeed, /Open-ended alert/);
	assert.match(rssFeed, /Immediate-start alert/);
	assert.doesNotMatch(rssFeed, /Future alert/);
	assert.doesNotMatch(rssFeed, /Expired exact alert/);
	assert.doesNotMatch(rssFeed, /Expired past alert/);
	assert.doesNotMatch(rssFeed, /Draft alert/);
});
