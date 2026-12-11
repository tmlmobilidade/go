import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
	type AlertPublishWindow,
	buildEffectiveAlertPublishStatusStage,
	buildExpiredAlertsFilter,
	buildPublicAlertsFilter,
	isAlertPublic,
	resolveAlertPublishStatus,
} from '../src/alerts/publish-status.js';
import { type UnixMilliseconds } from '@tmlmobilidade/go-types-shared';

const START = 1_750_000_000_000 as UnixMilliseconds;
const END = 1_750_010_000_000 as UnixMilliseconds;

function makeAlert(overrides: Partial<AlertPublishWindow> = {}): AlertPublishWindow {
	return {
		publish_end_date: END,
		publish_start_date: START,
		publish_status: 'published',
		...overrides,
	};
}

describe('resolveAlertPublishStatus', () => {
	it('keeps draft and archived alerts unchanged regardless of dates', () => {
		assert.equal(resolveAlertPublishStatus(makeAlert({ publish_status: 'draft' }), END + 1), 'draft');
		assert.equal(resolveAlertPublishStatus(makeAlert({ publish_status: 'archived' }), START), 'archived');
		assert.equal(resolveAlertPublishStatus(makeAlert({ publish_end_date: null, publish_status: 'archived' }), START), 'archived');
	});

	it('keeps published alerts published before publish_end_date or without an end date', () => {
		assert.equal(resolveAlertPublishStatus(makeAlert(), START - 1), 'published');
		assert.equal(resolveAlertPublishStatus(makeAlert(), START), 'published');
		assert.equal(resolveAlertPublishStatus(makeAlert(), END - 1), 'published');
		assert.equal(resolveAlertPublishStatus(makeAlert({ publish_end_date: null }), END + 10_000), 'published');
	});

	it('transitions published alerts to archived at and after publish_end_date', () => {
		assert.equal(resolveAlertPublishStatus(makeAlert(), END), 'archived');
		assert.equal(resolveAlertPublishStatus(makeAlert(), END + 1), 'archived');
	});
});

describe('isAlertPublic', () => {
	it('is not public before publish_start_date', () => {
		assert.equal(isAlertPublic(makeAlert(), START - 1), false);
	});

	it('becomes public when publish_start_date is reached and remains public before publish_end_date', () => {
		assert.equal(isAlertPublic(makeAlert(), START), true);
		assert.equal(isAlertPublic(makeAlert(), START + 1_000), true);
		assert.equal(isAlertPublic(makeAlert(), END - 1), true);
	});

	it('is no longer active at and after publish_end_date even when stored status is published', () => {
		assert.equal(isAlertPublic(makeAlert(), END), false);
		assert.equal(isAlertPublic(makeAlert(), END + 1), false);
	});

	it('supports open-ended and immediate-start published alerts', () => {
		assert.equal(isAlertPublic(makeAlert({ publish_end_date: null }), START - 1), false);
		assert.equal(isAlertPublic(makeAlert({ publish_end_date: null }), START), true);
		assert.equal(isAlertPublic(makeAlert({ publish_end_date: null }), END + 10_000), true);

		assert.equal(isAlertPublic(makeAlert({ publish_start_date: null }), START - 10_000), true);
		assert.equal(isAlertPublic(makeAlert({ publish_start_date: null }), END), false);

		assert.equal(isAlertPublic(makeAlert({ publish_end_date: null, publish_start_date: null }), START), true);
	});

	it('never exposes draft or archived alerts', () => {
		assert.equal(isAlertPublic(makeAlert({ publish_status: 'draft' }), START), false);
		assert.equal(isAlertPublic(makeAlert({ publish_status: 'archived' }), START), false);
	});
});

describe('alert publication query builders', () => {
	it('builds the public alerts MongoDB filter consistently', () => {
		assert.deepEqual(buildPublicAlertsFilter('cm', START), {
			$and: [
				{
					$or: [
						{ publish_start_date: null },
						{ publish_start_date: { $lte: START } },
					],
				},
				{
					$or: [
						{ publish_end_date: null },
						{ publish_end_date: { $gt: START } },
					],
				},
			],
			agency_id: 'cm',
			publish_status: 'published',
		});
	});

	it('builds the expired alerts filter and effective publish status stage', () => {
		assert.deepEqual(buildExpiredAlertsFilter(END), {
			publish_end_date: { $lte: END, $ne: null },
			publish_status: 'published',
		});

		assert.deepEqual(buildEffectiveAlertPublishStatusStage(END), {
			$set: {
				publish_status: {
					$cond: {
						else: '$publish_status',
						if: {
							$and: [
								{ $eq: ['$publish_status', 'published'] },
								{ $isNumber: '$publish_end_date' },
								{ $lte: ['$publish_end_date', END] },
							],
						},
						then: 'archived',
					},
				},
			},
		});
	});
});
