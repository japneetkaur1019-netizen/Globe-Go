import { getPassengerCount } from '../flightReducer.js';

export function validatePassengers(passengers, search) {
  const expectedCount = getPassengerCount(search);
  const errors = {};
  if (!expectedCount || passengers.length !== expectedCount) {
    errors.passengerCount = `Add details for all ${expectedCount} travelers selected in your search, or change your search first.`;
  }

  const adults = Number(search?.adults ?? 1);
  passengers.forEach((passenger, index) => {
    if (!passenger.firstName?.trim()) errors[`${index}-firstName`] = 'First name is required.';
    if (!passenger.lastName?.trim()) errors[`${index}-lastName`] = 'Last name is required.';

    const rawAge = String(passenger.age ?? '').trim();
    const age = Number(rawAge);
    if (!rawAge) errors[`${index}-age`] = 'Age is required.';
    else if (!Number.isInteger(age) || age < 1 || age > 120) errors[`${index}-age`] = 'Enter a whole age from 1 to 120.';
    else if (index < adults && age < 12) errors[`${index}-age`] = 'Adult travelers must be at least 12 years old.';
    else if (index >= adults && (age < 2 || age > 11)) errors[`${index}-age`] = 'Child travelers must be 2 to 11 years old.';
  });
  return errors;
}
