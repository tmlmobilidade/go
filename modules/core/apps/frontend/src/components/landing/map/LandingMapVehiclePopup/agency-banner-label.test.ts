import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { landingAgencyBannerLabel, landingAgencyInitialsSource } from './agency-banner-label.ts';

describe('landing agency banner', () => {
	test('uses the short name and keeps initials from the agency name', () => {
		const agency = { name: 'Carris Metropolitana', short_name: 'CM' };
		assert.equal(landingAgencyBannerLabel(agency, 'A2L1N'), 'CM');
		assert.equal(landingAgencyInitialsSource(agency, 'A2L1N'), 'Carris Metropolitana');
	});

	test('falls back to the agency name when the short name is missing', () => {
		assert.equal(landingAgencyBannerLabel({ name: 'Fertagus', short_name: '  ' }, '7NTB1'), 'Fertagus');
		assert.equal(landingAgencyBannerLabel({ name: 'Fertagus' }, '7NTB1'), 'Fertagus');
	});

	test('falls back to the agency id when no name is available', () => {
		assert.equal(landingAgencyBannerLabel(undefined, 'A2L1N'), 'A2L1N');
		assert.equal(landingAgencyInitialsSource({ short_name: 'CM' }, 'A2L1N'), 'A2L1N');
	});
});
