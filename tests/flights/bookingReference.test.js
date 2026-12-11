import test from 'node:test';
import assert from 'node:assert/strict';
import { getBookingReference } from '../../src/features/flights/utils/bookingReference.js';

test('booking references are stable for the same completed flight itinerary', () => {
  const booking = { flightId: 'offer-7', departDate: '2027-08-12', passengerCount: 2 };
  const reference = getBookingReference(booking);
  assert.match(reference, /^GG-[A-Z0-9]{6}$/);
  assert.equal(getBookingReference(booking), reference);
  assert.notEqual(getBookingReference({ ...booking, passengerCount: 3 }), reference);
});
