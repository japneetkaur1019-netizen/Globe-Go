export function filterWeekendDeals(deals, { maxPrice, vipOnly, sort }) {
  const matches = deals.filter((deal) =>
    (maxPrice === '' || deal.nightlyRate <= Number(maxPrice)) &&
    (!vipOnly || deal.vipAccess),
  );
  if (sort === 'low') return matches.sort((a, b) => a.nightlyRate - b.nightlyRate);
  if (sort === 'high') return matches.sort((a, b) => b.nightlyRate - a.nightlyRate);
  return matches;
}

export function suggestDestinations(destinations, input) {
  const query = input.trim().toLowerCase();
  if (!query) return [];
  return destinations.filter(({ name, country }) =>
    name.toLowerCase().includes(query) || country.toLowerCase().includes(query),
  ).slice(0, 6);
}
