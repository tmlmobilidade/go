import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { normalizeDepartureTime } from './normalize-departure-time.ts';

describe('normalizeDepartureTime', () => {
	test('pads a clock time and drops seconds', () => {
		assert.equal(normalizeDepartureTime('9:05'), '09:05');
		assert.equal(normalizeDepartureTime('09:05:00'), '09:05');
	});

	test('returns undefined for an empty or invalid time', () => {
		assert.equal(normalizeDepartureTime(undefined), undefined);
		assert.equal(normalizeDepartureTime(''), undefined);
		assert.equal(normalizeDepartureTime('24:00'), undefined);
		assert.equal(normalizeDepartureTime('noon'), undefined);
	});
});
