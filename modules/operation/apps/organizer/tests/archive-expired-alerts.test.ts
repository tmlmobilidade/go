import assert from 'node:assert/strict';
import { after, it, mock } from 'node:test';

import { type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';

const NOW = 1_750_010_000_000 as UnixMilliseconds;

interface StoredAlert {
	_id: string
	publish_end_date: null | UnixMilliseconds
	publish_start_date: null | UnixMilliseconds
	publish_status: 'archived' | 'draft' | 'published'
	updated_at: UnixMilliseconds
	updated_by: string
}

const documents: StoredAlert[] = [
	{
		_id: 'scheduled-future',
		publish_end_date: (NOW + 20_000) as UnixMilliseconds,
		publish_start_date: (NOW + 10_000) as UnixMilliseconds,
		publish_status: 'published',
		updated_at: (NOW - 5_000) as UnixMilliseconds,
		updated_by: 'user-1',
	},
	{
		_id: 'active-window',
		publish_end_date: (NOW + 10_000) as UnixMilliseconds,
		publish_start_date: (NOW - 10_000) as UnixMilliseconds,
		publish_status: 'published',
		updated_at: (NOW - 5_000) as UnixMilliseconds,
		updated_by: 'user-1',
	},
	{
		_id: 'active-open-ended',
		publish_end_date: null,
		publish_start_date: (NOW - 10_000) as UnixMilliseconds,
		publish_status: 'published',
		updated_at: (NOW - 5_000) as UnixMilliseconds,
		updated_by: 'user-1',
	},
	{
		_id: 'expired-exact',
		publish_end_date: NOW,
		publish_start_date: (NOW - 10_000) as UnixMilliseconds,
		publish_status: 'published',
		updated_at: (NOW - 5_000) as UnixMilliseconds,
		updated_by: 'user-1',
	},
	{
		_id: 'expired-past',
		publish_end_date: (NOW - 1) as UnixMilliseconds,
		publish_start_date: (NOW - 10_000) as UnixMilliseconds,
		publish_status: 'published',
		updated_at: (NOW - 5_000) as UnixMilliseconds,
		updated_by: 'user-1',
	},
	{
		_id: 'draft-past',
		publish_end_date: (NOW - 1) as UnixMilliseconds,
		publish_start_date: (NOW - 10_000) as UnixMilliseconds,
		publish_status: 'draft',
		updated_at: (NOW - 5_000) as UnixMilliseconds,
		updated_by: 'user-1',
	},
	{
		_id: 'already-archived',
		publish_end_date: (NOW - 1) as UnixMilliseconds,
		publish_start_date: (NOW - 10_000) as UnixMilliseconds,
		publish_status: 'archived',
		updated_at: (NOW - 5_000) as UnixMilliseconds,
		updated_by: 'user-1',
	},
];

let receivedFilter: unknown;
let receivedUpdate: unknown;

mock.module('@tmlmobilidade/go-interfaces-godb', {
	namedExports: {
		goDb: {
			operation: {
				alerts: {
					getCollection: async () => ({
						updateMany: async (
							filter: { publish_end_date: { $lte: number, $ne: null }, publish_status: string },
							update: { $set: Partial<StoredAlert> },
						) => {
							receivedFilter = filter;
							receivedUpdate = update;
							let modifiedCount = 0;
							for (const doc of documents) {
								const matchesStatus = doc.publish_status === filter.publish_status;
								const matchesEndDate = doc.publish_end_date !== null && doc.publish_end_date <= filter.publish_end_date.$lte;
								if (matchesStatus && matchesEndDate) {
									Object.assign(doc, update.$set);
									modifiedCount += 1;
								}
							}
							return { modifiedCount };
						},
					}),
				},
			},
		},
	},
});

after(() => mock.restoreAll());

it('archives only published alerts whose publish_end_date has elapsed', async () => {
	const { archiveExpiredAlertsTask } = await import('../src/tasks/alerts/archive-expired-alerts.js');

	const modifiedCount = await archiveExpiredAlertsTask(NOW);

	assert.equal(modifiedCount, 2);
	assert.deepEqual(receivedFilter, {
		publish_end_date: { $lte: NOW, $ne: null },
		publish_status: 'published',
	});
	assert.deepEqual(receivedUpdate, {
		$set: {
			publish_status: 'archived',
			updated_at: NOW,
			updated_by: 'system',
		},
	});

	const byId = new Map(documents.map(doc => [doc._id, doc]));
	assert.equal(byId.get('scheduled-future')?.publish_status, 'published');
	assert.equal(byId.get('active-window')?.publish_status, 'published');
	assert.equal(byId.get('active-open-ended')?.publish_status, 'published');
	assert.equal(byId.get('expired-exact')?.publish_status, 'archived');
	assert.equal(byId.get('expired-exact')?.updated_by, 'system');
	assert.equal(byId.get('expired-past')?.publish_status, 'archived');
	assert.equal(byId.get('expired-past')?.updated_by, 'system');
	assert.equal(byId.get('draft-past')?.publish_status, 'draft');
	assert.equal(byId.get('already-archived')?.publish_status, 'archived');
	assert.equal(byId.get('already-archived')?.updated_by, 'user-1');
});
