export function validateFlightSearch(search, today = localDate()) {
  if (!search?.origin?.code) return "Please select a departure airport.";
  if (!search?.destination?.code) return "Please select a destination airport.";
  if (search.origin.code === search.destination.code) return "Departure and destination cannot be the same airport.";
  if (!isValidDate(search.departDate)) return "Please choose a valid departure date.";
  if (search.departDate < today) return "Departure date cannot be in the past.";
  if (search.tripType === "round-trip") {
    if (!isValidDate(search.returnDate)) return "Please choose a valid return date.";
    if (search.returnDate < search.departDate) return "Return date must be on or after departure date.";
  }
  const adults = Number(search.adults);
  const children = Number(search.children);
  if (!Number.isInteger(adults) || adults < 1 || !Number.isInteger(children) || children < 0 || adults + children > 9) {
    return "Choose 1–9 travelers, including at least 1 adult.";
  }
  return "";
}

function localDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
