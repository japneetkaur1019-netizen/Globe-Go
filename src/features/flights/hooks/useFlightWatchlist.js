import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "globego-flight-watchlist-v1";

function readWatchlist() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function flightKey(flight, search) {
  return [
    search?.origin?.code,
    search?.destination?.code,
    search?.departDate,
    search?.returnDate,
    search?.cabin,
    flight?.airline,
    flight?.flightNumber,
    flight?.departure,
  ].join("|");
}

export function useFlightWatchlist() {
  const [savedFlights, setSavedFlights] = useState(readWatchlist);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedFlights));
    } catch {
      // Keep the in-memory watchlist usable when storage is unavailable.
    }
  }, [savedFlights]);

  const isSaved = useCallback((flight, search) => {
    const key = flightKey(flight, search);
    return savedFlights.some((item) => item.key === key);
  }, [savedFlights]);

  const toggleSaved = useCallback((flight, search, source) => {
    const key = flightKey(flight, search);
    setSavedFlights((current) => {
      const existing = current.find((item) => item.key === key);
      if (existing) return current.filter((item) => item.key !== key);
      return [{
        key,
        route: `${search.origin.city} (${search.origin.code}) → ${search.destination.city} (${search.destination.code})`,
        origin: search.origin,
        destination: search.destination,
        departDate: search.departDate,
        returnDate: search.returnDate || "",
        cabin: search.cabin || "Economy",
        airline: flight.airline,
        flightNumber: flight.flightNumber,
        departure: flight.departure,
        arrival: flight.arrival,
        duration: flight.duration,
        stops: flight.stops,
        currency: flight.currency || "INR",
        initialPrice: flight.price,
        currentPrice: flight.price,
        lowestPrice: flight.price,
        targetPrice: "",
        source,
        lastChecked: new Date().toISOString(),
      }, ...current];
    });
  }, []);

  const removeSaved = useCallback((key) => {
    setSavedFlights((current) => current.filter((item) => item.key !== key));
  }, []);

  const setTargetPrice = useCallback((key, value) => {
    setSavedFlights((current) => current.map((item) => (
      item.key === key ? { ...item, targetPrice: value } : item
    )));
  }, []);

  const refreshPrices = useCallback((flights, search) => {
    if (!flights.length) return;
    const prices = new Map(flights.map((flight) => [flightKey(flight, search), flight]));
    setSavedFlights((current) => {
      let changed = false;
      const updated = current.map((item) => {
        const latest = prices.get(item.key);
        if (!latest || latest.price === item.currentPrice) return item;
        changed = true;
        return {
          ...item,
          currentPrice: latest.price,
          lowestPrice: Math.min(item.lowestPrice, latest.price),
          lastChecked: new Date().toISOString(),
        };
      });
      return changed ? updated : current;
    });
  }, []);

  return { savedFlights, isSaved, toggleSaved, removeSaved, setTargetPrice, refreshPrices };
}

export function formatFlightPrice(amount, currency = "INR") {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
