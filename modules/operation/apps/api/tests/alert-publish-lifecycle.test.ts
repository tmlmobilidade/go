import assert from 'node:assert/strict';
import { after, describe, it, mock } from 'node:test';

import { type Alert } from '@tmlmobilidade/go-types-operation';
import { type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';
import { Dates } from '@tmlmobilidade/go-utils-dates';

const NOW = 1_750_010_000_000 as UnixMilliseconds;

const storedAlerts = new Map<string, Alert>();
let lastAggregatePipeline: unknown[] = [];

function makeStoredAlert(id: string, overrides: Partial<Alert> = {}): Alert {
	return {
		_id: id,
		active_period_end_date: null,
		active_period_start_date: NOW,
		agency_id: 'cm',
		auto_texts: false,
		cause: 'CONSTRUCTION',
		coordinates: null,
		created_at: NOW,
		created_by: 'u1',
		description: 'Test alert',
		effect: 'DETOUR',
		external_id: null,
		file_id: null,
		info_url: null,
		is_locked: false,
		municipality_ids: [],
		publish_end_date: (NOW + 10_000) as UnixMilliseconds,
		publish_start_date: (NOW - 10_000) as UnixMilliseconds,
		publish_status: 'published',
		reference_type: 'agency',
		references: [{ child_ids: [], parent_id: 'cm' }],
		title: 'Test alert',
		updated_at: NOW,
		updated_by: 'u1',
		user_instructions: '',
		...overrides,
	};
}

mock.module('@tmlmobilidade/go-interfaces-godb', {
	namedExports: {
		goDb: {
			operation: {
				alerts: {
					aggregate: async (pipeline: unknown[]) => {
						lastAggregatePipeline = pipeline;
						return [];
					},
					findOne: async (filter: { _id: string }) => storedAlerts.get(filter._id) ?? null,
					insertOne: async (doc: Partial<Alert>) => {
						const created = makeStoredAlert('created-1', doc);
						storedAlerts.set(created._id, created);
						return created;
					},
					updateOne: async (filter: { _id: string }, fields: Partial<Alert>) => {
						const existing = storedAlerts.get(filter._id);
						if (!existing) throw new Error('Not found');
						const updated = { ...existing, ...fields };
						storedAlerts.set(filter._id, updated);
						return updated;
					},
				},
			},
		},
	},
});

mock.method(Dates, 'now', () => Dates.fromUnixMilliseconds(NOW));

function createReply() {
	let statusCode = 200;
	let payload: unknown;
	const reply = {
		code(code: number) {
			statusCode = code;
			return reply;
		},
		header() {
			return reply;
		},
		send(body: unknown) {
			payload = body;
			return reply;
		},
		status(code: number) {
			statusCode = code;
			return reply;
		},
	};
	return {
		getPayload: () => payload as { data?: Alert, error?: unknown },
		getStatusCode: () => statusCode,
		reply: reply as never,
	};
}

after(() => mock.restoreAll());

describe('alerts API publish lifecycle handlers', () => {
	it('archives already-expired alerts on creation while preserving scheduled published alerts', async () => {
		const { createAlertHandler } = await import('../src/endpoints/alerts/handlers/create-alert.js');

		const expiredReply = createReply();
		await createAlertHandler(
			{
				body: {
					active_period_start_date: NOW,
					agency_id: 'cm',
					cause: 'CONSTRUCTION',
					description: 'Expired on create',
					effect: 'DETOUR',
					publish_end_date: NOW,
					publish_start_date: (NOW - 5_000) as UnixMilliseconds,
					publish_status: 'published',
					reference_type: 'agency',
					references: [{ child_ids: [], parent_id: 'cm' }],
					title: 'Expired on create',
				},
				me: { _id: 'u1' },
			} as never,
			expiredReply.reply,
		);
		assert.equal(expiredReply.getStatusCode(), 201);
		assert.equal(expiredReply.getPayload().data?.publish_status, 'archived');

		const futureReply = createReply();
		await createAlertHandler(
			{
				body: {
					active_period_start_date: NOW,
					agency_id: 'cm',
					cause: 'CONSTRUCTION',
					description: 'Scheduled for future',
					effect: 'DETOUR',
					publish_end_date: (NOW + 20_000) as UnixMilliseconds,
					publish_start_date: (NOW + 10_000) as UnixMilliseconds,
					publish_status: 'published',
					reference_type: 'agency',
					references: [{ child_ids: [], parent_id: 'cm' }],
					title: 'Scheduled for future',
				},
				me: { _id: 'u1' },
			} as never,
			futureReply.reply,
		);
		assert.equal(futureReply.getStatusCode(), 201);
		assert.equal(futureReply.getPayload().data?.publish_status, 'published');
	});

	it('returns archived status from getAlertHandler when publish_end_date has elapsed', async () => {
		const { getAlertHandler } = await import('../src/endpoints/alerts/handlers/get-alert.js');
		storedAlerts.set('stale-published', makeStoredAlert('stale-published', {
			publish_end_date: (NOW - 1) as UnixMilliseconds,
			publish_status: 'published',
		}));

		const detailReply = createReply();
		await getAlertHandler({ params: { id: 'stale-published' } } as never, detailReply.reply);
		assert.equal(detailReply.getStatusCode(), 200);
		assert.equal(detailReply.getPayload().data?.publish_status, 'archived');
	});

	it('resolves publish_status to archived in updateAlertHandler when publish_end_date has elapsed', async () => {
		const { updateAlertHandler } = await import('../src/endpoints/alerts/handlers/update-alert.js');
		storedAlerts.set('to-expire', makeStoredAlert('to-expire', {
			publish_end_date: (NOW + 5_000) as UnixMilliseconds,
			publish_status: 'published',
		}));

		const updateReply = createReply();
		await updateAlertHandler(
			{
				body: { publish_end_date: (NOW - 10) as UnixMilliseconds },
				me: { _id: 'u2' },
				params: { id: 'to-expire' },
			} as never,
			updateReply.reply,
		);
		assert.equal(updateReply.getStatusCode(), 200);
		assert.equal(updateReply.getPayload().data?.publish_status, 'archived');
	});

	it('derives effective publish_status before filtering in listAlertsHandler', async () => {
		const { listAlertsHandler } = await import('../src/endpoints/alerts/handlers/list-alerts.js');
		const listReply = createReply();
		await listAlertsHandler(
			{
				body: {
					agency_ids: ['cm'],
					causes: ['CONSTRUCTION'],
					effects: ['DETOUR'],
					publish_date_filter_end: (NOW + 50_000) as UnixMilliseconds,
					publish_date_filter_start: (NOW - 50_000) as UnixMilliseconds,
					publish_status: ['published'],
					reference_type: ['agency'],
				},
				permissions: [
					{
						action: 'read',
						resources: { agency_ids: ['*'], reference_types: ['*'] },
						scope: 'alerts',
					},
				],
			} as never,
			listReply.reply,
		);

		assert.equal(listReply.getStatusCode(), 200);
		assert.equal(lastAggregatePipeline.length, 5);
		assert.ok('$set' in (lastAggregatePipeline[1] as Record<string, unknown>));
		assert.deepEqual(lastAggregatePipeline[2], {
			$match: {
				publish_status: { $in: ['published'] },
			},
		});
	});
});
