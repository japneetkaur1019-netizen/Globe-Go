export function getBookingReference({ flightId, departDate, passengerCount }) {
  const source = `${flightId || ''}|${departDate || ''}|${passengerCount || 0}`;
  let hash = 0;
  for (const character of source) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return `GG-${hash.toString(36).toUpperCase().padStart(6, '0').slice(-6)}`;
}
