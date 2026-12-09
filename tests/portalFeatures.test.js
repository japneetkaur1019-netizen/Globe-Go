import test from 'node:test';
import assert from 'node:assert/strict';
import { filterWeekendDeals, suggestDestinations } from '../src/utils/portalFilters.js';
import destinations from '../src/data/destination.js';
import { passwordVerifier } from '../src/utils/localAccounts.js';

test('weekend deals combine price and VIP filters and preserve source order', () => {
  const deals = [
    { id: 1, nightlyRate: 3200, vipAccess: true },
    { id: 2, nightlyRate: 900, vipAccess: false },
    { id: 3, nightlyRate: 1600, vipAccess: true },
  ];
  assert.deepEqual(filterWeekendDeals(deals, { maxPrice: '3200', vipOnly: true, sort: 'low' }).map(({ id }) => id), [3, 1]);
  assert.deepEqual(filterWeekendDeals(deals, { maxPrice: '1000', vipOnly: true, sort: 'high' }), []);
  assert.deepEqual(filterWeekendDeals(deals, { maxPrice: '', vipOnly: false, sort: 'high' }).map(({ id }) => id), [1, 3, 2]);
  assert.deepEqual(deals.map(({ id }) => id), [1, 2, 3]);
});

test('suggestions match cities and countries and accept an unmatched query', () => {
  assert.deepEqual(suggestDestinations(destinations, '  jAPan ').map(({ name }) => name), ['Tokyo', 'Kyoto']);
  assert.deepEqual(suggestDestinations(destinations, 'chiang').map(({ name }) => name), ['Chiang Mai']);
  assert.deepEqual(suggestDestinations(destinations, 'missing-place'), []);
  assert.deepEqual(suggestDestinations(destinations, ' '), []);
});

test('browser password verifier depends on the password and salt', async () => {
  const salt = Array(16).fill(1);
  const verifier = await passwordVerifier('Test-pass-01', salt);
  assert.equal(await passwordVerifier('Test-pass-01', salt), verifier);
  assert.notEqual(await passwordVerifier('wrong-password', salt), verifier);
  assert.notEqual(await passwordVerifier('Test-pass-01', Array(16).fill(2)), verifier);
});
