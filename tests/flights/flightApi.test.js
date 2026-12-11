import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { getFlights } from '../../src/features/flights/services/api.js';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

const search = {
  origin: { code: 'DEL' },
  destination: { code: 'BOM' },
  tripType: 'round-trip',
  departDate: '2027-01-10',
  returnDate: '2027-01-17',
  adults: 2,
  children: 1,
  cabin: 'Economy',
};

test('maps a successful API response to flight results', async () => {
  globalThis.fetch = async (_url, options) => {
    const body = JSON.parse(options.body);
    assert.deepEqual(body, {
      origin: 'DEL', destination: 'BOM', departDate: '2027-01-10', returnDate: '2027-01-17',
      adults: 2, children: 1, cabin: 'Economy',
    });
    return { ok: true, json: async () => ({ source: 'duffel', data: [{ id: 'offer-1' }] }) };
  };
  assert.deepEqual(await getFlights(search), { data: [{ id: 'offer-1' }], source: 'duffel', message: '' });
});

test('keeps an empty live response distinct from API unavailability', async () => {
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ source: 'duffel', message: 'No offers for these dates.', data: [] }),
  });
  assert.deepEqual(await getFlights(search), { data: [], source: 'duffel', message: 'No offers for these dates.' });
});

test('preserves an explicitly configured demo response', async () => {
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ source: 'demo', message: 'Live search is not configured.', data: [] }),
  });
  assert.deepEqual(await getFlights(search), { data: [], source: 'demo', message: 'Live search is not configured.' });
});

test('preserves the API error message and marks failed requests unavailable for retry UI', async () => {
  globalThis.fetch = async () => ({ ok: false, status: 503, json: async () => ({ error: 'Service is offline.' }) });
  assert.deepEqual(await getFlights(search), { data: [], source: 'unavailable', message: 'Service is offline.' });
});

test('turns network errors into an unavailable result instead of fake live offers', async () => {
  globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
  const result = await getFlights(search);
  assert.equal(result.source, 'unavailable');
  assert.equal(result.data.length, 0);
  assert.match(result.message, /Failed to fetch/);
});
