/* * */

import { InfrastructureStopsV1ExtractionPropertiesSchema } from '@tmlmobilidade/go-types-extractions';
import assert from 'node:assert/strict';
import { test } from 'node:test';

/* * */

const lifecycle = { lifecycle_statuses: ['active'] as ['active'] };

test('a list export still requires at least one agency', () => {
	const parsed = InfrastructureStopsV1ExtractionPropertiesSchema.safeParse({
		agency_ids: [],
		...lifecycle,
	});

	assert.equal(parsed.success, false);
});

test('a stop detail export can name stop ids without agencies', () => {
	const parsed = InfrastructureStopsV1ExtractionPropertiesSchema.safeParse({
		agency_ids: [],
		stop_ids: ['100001'],
		...lifecycle,
	});

	assert.equal(parsed.success, true);
});
