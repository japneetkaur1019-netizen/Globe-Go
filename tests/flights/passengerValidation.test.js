import test from 'node:test';
import assert from 'node:assert/strict';
import { validatePassengers } from '../../src/features/flights/utils/passengerValidation.js';

const search = { adults: 1, children: 1 };
const validPassengers = [
  { firstName: 'Asha', lastName: 'Rao', age: '32' },
  { firstName: 'Kiran', lastName: 'Rao', age: '8' },
];

test('accepts complete adult and child details with age ranges', () => {
  assert.deepEqual(validatePassengers(validPassengers, search), {});
});

test('requires names and valid whole-number ages', () => {
  const errors = validatePassengers([
    { firstName: ' ', lastName: '', age: '12.5' },
    { firstName: 'Kiran', lastName: 'Rao', age: '' },
  ], search);
  assert.equal(errors['0-firstName'], 'First name is required.');
  assert.equal(errors['0-lastName'], 'Last name is required.');
  assert.match(errors['0-age'], /whole age/);
  assert.equal(errors['1-age'], 'Age is required.');
});

test('enforces adult and child age bands and expected passenger count', () => {
  const tooYoungAdult = validatePassengers([{ ...validPassengers[0], age: '11' }, validPassengers[1]], search);
  assert.match(tooYoungAdult['0-age'], /Adult travelers/);
  const tooOldChild = validatePassengers([validPassengers[0], { ...validPassengers[1], age: '12' }], search);
  assert.match(tooOldChild['1-age'], /Child travelers/);
  assert.ok(validatePassengers(validPassengers.slice(0, 1), search).passengerCount);
});
