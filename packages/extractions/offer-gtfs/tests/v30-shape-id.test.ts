import assert from 'node:assert/strict';
import test from 'node:test';

import { patternDirectionMapper } from '@tmlmobilidade/go-types-offer';

test('v30 shape_id combines route_id and direction_id', () => {
	const routeId = '0101A';
	const direction = patternDirectionMapper.toGtfs('outbound');
	assert.equal(`${routeId}${direction}`, '0101A0');
});