import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { filterUsersByOrganization } from './filter-users-by-organization.ts';

const users = [
	{ _id: 'a', organization_id: 'org-1' },
	{ _id: 'b', organization_id: 'org-2' },
	{ _id: 'c', organization_id: 'org-1' },
];

describe('filterUsersByOrganization', () => {
	test('keeps every user when the filter is inactive', () => {
		assert.deepEqual(filterUsersByOrganization(users, ['org-1'], false), users);
	});

	test('keeps every user when nothing is selected', () => {
		assert.deepEqual(filterUsersByOrganization(users, [], true), users);
	});

	test('keeps users assigned to any selected organization', () => {
		assert.deepEqual(filterUsersByOrganization(users, ['org-2'], true), [users[1]]);
		assert.deepEqual(filterUsersByOrganization(users, ['org-1', 'org-2'], true), users);
	});
});
