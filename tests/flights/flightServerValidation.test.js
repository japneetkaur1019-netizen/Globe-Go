import test from 'node:test';
import assert from 'node:assert/strict';
import { searchDuffelFlights, validDate } from '../../server.js';

test('server accepts real calendar dates and rejects impossible dates', () => {
  assert.equal(validDate('2028-02-29'), true);
  assert.equal(validDate('2027-02-29'), false);
  assert.equal(validDate('2027-02-30'), false);
  assert.equal(validDate('2027-2-03'), false);
});

test('server rejects malformed and reversed date ranges before contacting Duffel', async () => {
  const originalToken = process.env.DUFFEL_ACCESS_TOKEN;
  process.env.DUFFEL_ACCESS_TOKEN = 'test-token-not-used';
  const base = {
    origin: 'DEL', destination: 'BOM', departDate: '2099-01-10', returnDate: '2099-01-17', adults: 1, children: 0,
  };

  try {
    await assert.rejects(searchDuffelFlights({ ...base, departDate: '2099-02-30' }), /valid departure and return dates/);
    await assert.rejects(searchDuffelFlights({ ...base, returnDate: '2099-01-09' }), /on or after departure date/);
    await assert.rejects(searchDuffelFlights({ ...base, departDate: '2000-01-01' }), /cannot be in the past/);
    await assert.rejects(searchDuffelFlights({ ...base, origin: 'DEL', destination: 'DEL' }), /different valid airport codes/);
  } finally {
    if (originalToken === undefined) delete process.env.DUFFEL_ACCESS_TOKEN;
    else process.env.DUFFEL_ACCESS_TOKEN = originalToken;
  }
});
