import test from 'node:test';
import assert from 'node:assert/strict';
import { CARD_RULES, UPI_RULES, passesLuhn } from '../../src/features/flights/utils/paymentValidation.js';

test('card validation checks numeric length and Luhn checksum', () => {
  assert.equal(passesLuhn('4532 8892 1045 7789'), true);
  assert.equal(passesLuhn('4242 4242 4242 4242'), true);
  assert.equal(passesLuhn('4242 4242 4242 4241'), false);
  assert.match(CARD_RULES.cardNumber('4111111111111'), /valid 15 or 16/);
  assert.match(CARD_RULES.cvv('ab3'), /3 or 4-digit/);
  assert.equal(CARD_RULES.cvv('1234'), '');
});

test('expiry validation accepts the current month through month end', () => {
  assert.equal(CARD_RULES.expiry('06/27', new Date(2027, 5, 20)), '');
  assert.match(CARD_RULES.expiry('05/27', new Date(2027, 5, 1)), /expired/);
  assert.match(CARD_RULES.expiry('13/27', new Date(2027, 0, 1)), /MM\/YY/);
});

test('UPI validation checks both sides of the handle', () => {
  assert.equal(UPI_RULES.upiId('traveler@okhdfcbank'), '');
  assert.match(UPI_RULES.upiId('traveler@'), /valid UPI ID/);
  assert.match(UPI_RULES.upiId('@bank'), /valid UPI ID/);
});
