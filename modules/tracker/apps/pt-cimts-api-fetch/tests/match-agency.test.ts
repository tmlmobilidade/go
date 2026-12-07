/* * */

import { OperationalDateIntSchema } from '@tmlmobilidade/go-types-shared';
import { Dates } from '@tmlmobilidade/go-utils-dates';
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { type CandidateRide, matchAgency } from '../src/match-agency.js';

/* * */

const eventTime = Dates.fromISO('2026-11-27T02:00:00Z');
const serviceDate = OperationalDateIntSchema.parse('20261126');
const ride: CandidateRide = {
	agency_id: 'PR6AC',
	operational_date: serviceDate,
	start_time_scheduled: eventTime.minus({ hours: 3 }).unix_milliseconds,
	trip_id: 'shared-trip',
};

test('uses the service date to resolve a trip shared by two agencies', () => {
	const otherRide = { ...ride, agency_id: 'PS9A5', operational_date: OperationalDateIntSchema.parse('20261127') };
	assert.equal(matchAgency({ serviceDate }, [ride, otherRide]), 'PR6AC');
	assert.equal(matchAgency({ serviceDate }, [otherRide]), 'unmatched');
});

test('uses the scheduled-start window when the service date is absent', () => {
	const window = eventTime.std_window;
	const outsideWindow = { ...ride, agency_id: 'REIHT', start_time_scheduled: eventTime.minus({ days: 1 }).unix_milliseconds };
	assert.equal(matchAgency({ window }, [ride, outsideWindow]), 'PR6AC');
	assert.equal(matchAgency({ window }, [outsideWindow]), 'unmatched');
});

test('requires one distinct agency from the feed allowlist', () => {
	assert.equal(matchAgency({ serviceDate }, [ride, ride, { ...ride, agency_id: 'OTHER' }]), 'PR6AC');
	assert.equal(matchAgency({ serviceDate }, [ride, { ...ride, agency_id: 'HTOAW' }]), 'ambiguous');
	assert.equal(matchAgency({ serviceDate }, []), 'unmatched');
});
