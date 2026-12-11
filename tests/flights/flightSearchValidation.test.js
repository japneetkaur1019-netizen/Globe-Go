import test from 'node:test';
import assert from 'node:assert/strict';
import { validateFlightSearch } from '../../src/features/flights/utils/flightSearchValidation.js';

const validSearch = {
  origin: { code: 'DEL' },
  destination: { code: 'BOM' },
  tripType: 'round-trip',
  departDate: '2027-01-10',
  returnDate: '2027-01-17',
  adults: 2,
  children: 1,
};

test('accepts a valid round trip and a valid one-way search', () => {
  assert.equal(validateFlightSearch(validSearch, '2027-01-01'), '');
  assert.equal(validateFlightSearch({ ...validSearch, tripType: 'one-way', returnDate: '' }, '2027-01-01'), '');
});

test('requires selected, different airports', () => {
  assert.match(validateFlightSearch({ ...validSearch, origin: null }), /departure airport/);
  assert.match(validateFlightSearch({ ...validSearch, destination: null }), /destination airport/);
  assert.match(validateFlightSearch({ ...validSearch, destination: validSearch.origin }), /cannot be the same/);
});

test('rejects past and impossible dates and requires a round-trip return date', () => {
  assert.match(validateFlightSearch(validSearch, '2027-01-11'), /past/);
  assert.match(validateFlightSearch({ ...validSearch, departDate: '2027-02-30' }, '2027-01-01'), /valid departure date/);
  assert.match(validateFlightSearch({ ...validSearch, returnDate: '' }, '2027-01-01'), /valid return date/);
  assert.match(validateFlightSearch({ ...validSearch, returnDate: '2027-01-09' }, '2027-01-01'), /on or after/);
});

test('limits the party to 1–9 travelers with at least one adult', () => {
  assert.match(validateFlightSearch({ ...validSearch, adults: 8, children: 2 }, '2027-01-01'), /1–9 travelers/);
  assert.match(validateFlightSearch({ ...validSearch, adults: 0, children: 1 }, '2027-01-01'), /1–9 travelers/);
  assert.match(validateFlightSearch({ ...validSearch, adults: 1.5 }, '2027-01-01'), /1–9 travelers/);
});
