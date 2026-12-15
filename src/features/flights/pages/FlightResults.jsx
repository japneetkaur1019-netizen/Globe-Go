import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plane,
  Clock,
  ArrowRight,
  Filter,
  SlidersHorizontal,
  Luggage,
  Coffee,
  ShieldCheck,
  Star,
  Calendar,
  Users,
  Bookmark
} from "lucide-react";
import { getFlights } from "../services/api.js";
import { useFlightBooking } from "../context/useFlightBooking.js";
import { useFlightWatchlist } from "../hooks/useFlightWatchlist.js";
import "./FlightResults.css";

const DEPARTURE_WINDOWS = [
  { value: "any", label: "Any time" },
  { value: "morning", label: "Morning (5 am–noon)" },
  { value: "afternoon", label: "Afternoon (noon–5 pm)" },
  { value: "evening", label: "Evening (5–10 pm)" },
  { value: "night", label: "Night (10 pm–5 am)" },
];

function matchesDepartureWindow(flight, window) {
  if (window === "any") return true;
  const hour = Number(flight.departure?.slice(0, 2));
  if (!Number.isFinite(hour)) return false;
  if (window === "morning") return hour >= 5 && hour < 12;
  if (window === "afternoon") return hour >= 12 && hour < 17;
  if (window === "evening") return hour >= 17 && hour < 22;
  return hour >= 22 || hour < 5;
}

export default function FlightResults() {
  const navigate = useNavigate();
  const { state, dispatch } = useFlightBooking();
  const { savedFlights, isSaved, toggleSaved, refreshPrices } = useFlightWatchlist();
  const { search } = state;

  const [selectedAirlines, setSelectedAirlines] = useState([]);
  const [stops, setStops] = useState("all");
  const [departureWindow, setDepartureWindow] = useState("any");
  const [sortBy, setSortBy] = useState("price");
  const [maxPrice, setMaxPrice] = useState(100000);
  const [compareIds, setCompareIds] = useState([]);
  const [comparisonOpen, setComparisonOpen] = useState(false);
  const maxPriceLimit = 100000;

  const hasSearch = Boolean(search?.origin && search?.destination);
  const originCode = search?.origin?.code;
  const destinationCode = search?.destination?.code;
  const cabin = search?.cabin;
  const [flightResponse, setFlightResponse] = useState(null);
  const [requestAttempt, setRequestAttempt] = useState(0);
  const requestKey = [
    originCode,
    destinationCode,
    search?.departDate,
    search?.returnDate,
    search?.tripType,
    search?.adults,
    search?.children,
    cabin,
    requestAttempt,
  ].join("|");
  const currentResponse = flightResponse?.key === requestKey ? flightResponse : null;

  const apiFlights = currentResponse?.data ?? null;
  const dataSource = currentResponse?.source || "demo";
  const sourceMessage = currentResponse?.message || "";

  useEffect(() => {
    if (!hasSearch) return undefined;
    let cancelled = false; // ignore a late response if the user leaves / searches again

    getFlights(search).then((response) => {
      if (!cancelled) {
        setFlightResponse({ key: requestKey, ...response });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [hasSearch, requestKey, search]);

  // Find exact flights from dataset or synthesize
  const availableFlights = useMemo(() => {
    if (!hasSearch || apiFlights === null) return [];
    return apiFlights;
  }, [hasSearch, apiFlights]);

  useEffect(() => {
    refreshPrices(availableFlights, search);
  }, [availableFlights, refreshPrices, search]);

  const compareFlights = compareIds
    .map((id) => availableFlights.find((flight) => flight.id === id))
    .filter(Boolean);

  // All distinct airlines on this route
  const allAirlines = useMemo(() => {
    return [...new Set(availableFlights.map((f) => f.airline))];
  }, [availableFlights]);

  // Filter & Sort
  const filteredFlights = useMemo(() => {
    let list = availableFlights.filter((flight) => {
      const matchAirline = selectedAirlines.length === 0 || selectedAirlines.includes(flight.airline);
      const matchStops = stops === "all" || flight.stops === Number(stops);
      const matchPrice = flight.price <= maxPrice;
      const matchDepartureTime = matchesDepartureWindow(flight, departureWindow);
      return matchAirline && matchStops && matchPrice && matchDepartureTime;
    });

    if (sortBy === "price") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "duration") {
      list.sort((a, b) => a.durationMinutes - b.durationMinutes);
    } else if (sortBy === "departure") {
      list.sort((a, b) => a.departure.localeCompare(b.departure));
    } else if (sortBy === "rating") {
      list.sort((a, b) => (Number.isFinite(b.rating) ? b.rating : -1) - (Number.isFinite(a.rating) ? a.rating : -1));
    }

    return list;
  }, [availableFlights, selectedAirlines, stops, maxPrice, departureWindow, sortBy]);

  const toggleAirline = (airline) => {
    if (selectedAirlines.includes(airline)) {
      setSelectedAirlines(selectedAirlines.filter((a) => a !== airline));
    } else {
      setSelectedAirlines([...selectedAirlines, airline]);
    }
  };

  const toggleCompare = (flightId) => {
    if (compareIds.includes(flightId)) {
      const remaining = compareIds.filter((id) => id !== flightId);
      setCompareIds(remaining);
      if (remaining.length < 2) setComparisonOpen(false);
      return;
    }
    if (compareIds.length < 3) {
      const nextIds = [...compareIds, flightId];
      setCompareIds(nextIds);
      if (nextIds.length >= 2) setComparisonOpen(true);
    }
  };

  // Loading state while the REST request is running
  if (hasSearch && apiFlights === null) {
    return (
      <div className="results-page">
        <div className="results-container">
          <p style={{ textAlign: "center", padding: "60px 0" }}>
            Searching flights {search.origin.code} → {search.destination.code}...
          </p>
        </div>
      </div>
    );
  }

  // Safety fallback if accessed without search
  if (!hasSearch) {
    return (
      <div className="results-page">
        <div className="results-container">
          <div className="results-empty card">
            <div className="empty-icon-wrap">
              <Plane size={44} />
            </div>
            <h2>No flight search selected</h2>
            <p>Please enter your departure and destination airports to find flights.</p>
            <button className="btn btn-primary" onClick={() => navigate("/flights")}>
              Search Flights
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSelectFlight = (flight) => {
    dispatch({
      type: "SELECT_FLIGHT",
      payload: flight,
    });
    navigate("/flights/passengers");
  };

  return (
    <div className="results-page">
      <div className="results-container">

        <div role={dataSource === "unavailable" ? "alert" : "status"} className="card" style={{ padding: "12px 16px", marginBottom: 16 }}>
          {dataSource === "ignav"
            ? "Live flight offers from Ignav. Airline prices and availability can change."
            : dataSource === "unavailable"
              ? `Flight search service unavailable: ${sourceMessage || "Check that the API server is running."}`
              : `Demo flight estimates${sourceMessage ? `: ${sourceMessage}` : ". Live availability requires an Ignav API key."}`}
          {dataSource === "unavailable" && (
            <button type="button" className="btn btn-outline" onClick={() => setRequestAttempt((attempt) => attempt + 1)}>
              Retry search
            </button>
          )}
        </div>

        {/* Search Route Summary Header */}
        <div className="results-route-summary card">
          <div className="route-info-left">
            <div className="route-badges">
              <span className="cabin-badge">{search.cabin || "Economy"}</span>
              <span className="trip-badge">{search.tripType === "round-trip" ? "Round Trip" : "One Way"}</span>
            </div>
            <h1 className="route-title">
              {search.origin.city} ({search.origin.code}) <ArrowRight size={20} className="route-arrow" /> {search.destination.city} ({search.destination.code})
            </h1>
            <div className="route-sub-meta">
              <span><Calendar size={14} /> {search.departDate || "Selected Date"}</span>
              <span><Users size={14} /> {search.adults + (search.children || 0)} Traveler{(search.adults + (search.children || 0)) > 1 ? "s" : ""}</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-outline change-search-btn"
            onClick={() => navigate("/flights")}
          >
            Change Search
          </button>
        </div>

        {/* Layout: Filters Sidebar + Flight Cards List */}
        <div className="results-main-layout">

          {/* Filters Sidebar */}
          <aside className="results-filter-sidebar card">
            <div className="filter-header">
              <h3><Filter size={16} /> Filter Flights</h3>
              {(selectedAirlines.length > 0 || stops !== "all" || maxPrice < maxPriceLimit || departureWindow !== "any") && (
                <button
                  type="button"
                  className="reset-filters-link"
                  onClick={() => {
                    setSelectedAirlines([]);
                    setStops("all");
                    setDepartureWindow("any");
                    setMaxPrice(maxPriceLimit);
                  }}
                >
                  Reset
                </button>
              )}
            </div>

            {/* Stops Filter */}
            <div className="filter-group">
              <label className="filter-label">Stops</label>
              <div className="filter-options-stack">
                <label className="filter-radio-label">
                  <input
                    type="radio"
                    name="stops"
                    value="all"
                    checked={stops === "all"}
                    onChange={() => setStops("all")}
                  />
                  <span>All Flights ({availableFlights.length})</span>
                </label>
                <label className="filter-radio-label">
                  <input
                    type="radio"
                    name="stops"
                    value="0"
                    checked={stops === "0"}
                    onChange={() => setStops("0")}
                  />
                  <span>Non-stop only</span>
                </label>
                <label className="filter-radio-label">
                  <input
                    type="radio"
                    name="stops"
                    value="1"
                    checked={stops === "1"}
                    onChange={() => setStops("1")}
                  />
                  <span>1 Stop</span>
                </label>
                <label className="filter-radio-label">
                  <input
                    type="radio"
                    name="stops"
                    value="2"
                    checked={stops === "2"}
                    onChange={() => setStops("2")}
                  />
                  <span>2 Stops</span>
                </label>
              </div>
            </div>

            <div className="filter-group filter-price-group">
              <label className="filter-label" htmlFor="max-flight-price">Maximum price</label>
              <div className="filter-price-value">₹{maxPrice.toLocaleString("en-IN")}</div>
              <input
                id="max-flight-price"
                className="filter-price-range"
                type="range"
                min="0"
                max={maxPriceLimit}
                step="500"
                value={maxPrice}
                onChange={(event) => setMaxPrice(Number(event.target.value))}
                aria-label="Maximum price per traveler"
              />
              <div className="filter-price-limits" aria-hidden="true">
                <span>₹0</span><span>₹1,00,000+</span>
              </div>
            </div>

            <div className="filter-group">
              <span className="filter-label">Departure time</span>
              <div className="filter-options-stack">
                {DEPARTURE_WINDOWS.map((window) => {
                  const count = availableFlights.filter((flight) => matchesDepartureWindow(flight, window.value)).length;
                  return (
                    <label className="filter-radio-label" key={window.value}>
                      <input
                        type="radio"
                        name="departure-time"
                        value={window.value}
                        checked={departureWindow === window.value}
                        onChange={() => setDepartureWindow(window.value)}
                      />
                      <span>{window.label} ({count})</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Airlines Filter */}
            <div className="filter-group">
              <label className="filter-label">Airlines</label>
              <div className="filter-checkbox-stack">
                {allAirlines.map((airline) => (
                  <label key={airline} className="filter-checkbox-label">
                    <input
                      type="checkbox"
                      checked={selectedAirlines.includes(airline)}
                      onChange={() => toggleAirline(airline)}
                    />
                    <span>{airline}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Trust badge info */}
            <div className="filter-trust-badge">
              <ShieldCheck size={16} color="#107c41" />
              <span>{dataSource === "ignav" ? "Live fare data; prices and availability can change. Check fare details before booking." : "Demo estimates only; baggage and fees may vary."}</span>
            </div>
          </aside>

          {/* Results List Pane */}
          <div className="results-content-pane">

            {/* Sort bar */}
            <div className="sort-toolbar card">
              <span className="results-count-text">
                Showing <strong>{filteredFlights.length}</strong> flight options
              </span>

              <div className="sort-select-wrap">
                <SlidersHorizontal size={14} />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort flight results"
                >
                  <option value="price">Cheapest Price</option>
                  <option value="duration">Fastest Flight</option>
                  <option value="departure">Earliest Departure</option>
                  <option value="rating">Highest Airline Rating</option>
                </select>
              </div>
            </div>

            {/* Flights List */}
            {filteredFlights.length === 0 ? (
              <div className="no-flights-found card">
                <Plane size={36} className="text-muted" />
                <h3>{dataSource === "unavailable" ? "Could not load flight results" : dataSource === "ignav" ? "No live offers found" : "No flights match the current filters"}</h3>
                <p>{dataSource === "unavailable" || dataSource === "ignav" ? (sourceMessage || "Try different dates or airports.") : "Try resetting the stops or airline filters on the left."}</p>
                {dataSource === "unavailable" ? (
                  <button type="button" className="btn btn-outline" onClick={() => setRequestAttempt((attempt) => attempt + 1)}>
                    Retry search
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      setSelectedAirlines([]);
                      setStops("all");
                      setDepartureWindow("any");
                      setMaxPrice(maxPriceLimit);
                    }}
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="flights-cards-stack">
                {filteredFlights.map((flight) => (
                  <div className="flight-deal-card card" key={flight.id}>
                    {/* Airline Left Info */}
                    <div className="flight-card-airline">
                      <div className="airline-icon-avatar">
                        {flight.airline.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <strong className="airline-title">{flight.airline}</strong>
                        <span className="flight-number-sub">{flight.flightNumber}</span>
                        {flight.rating && <div className="airline-rating-tag">
                          <Star size={11} fill="#ffc72c" color="#ffc72c" />
                          <span>{flight.rating}</span>
                        </div>}
                      </div>
                    </div>

                    {/* Flight Schedule Middle Node */}
                    <div className="flight-card-schedule">
                      <div className="sched-node">
                        <span className="sched-time">{flight.departure}</span>
                        <span className="sched-code">{flight.from}</span>
                      </div>

                      <div className="sched-mid">
                        <span className="sched-duration"><Clock size={12} /> {flight.duration}</span>
                        <div className="flight-track-line">
                          <span className="track-dot"></span>
                          <div className="track-bar"></div>
                          <Plane size={15} className="plane-mini-icon" />
                          <div className="track-bar"></div>
                          <span className="track-dot"></span>
                        </div>
                        <span className="stops-sub-label">
                          {flight.stops === 0 ? "Non-stop" : `${flight.stops} ${flight.stops === 1 ? "stop" : "stops"}`}
                        </span>
                      </div>

                      <div className="sched-node text-right">
                        <span className="sched-time">{flight.arrival}</span>
                        <span className="sched-code">{flight.to}</span>
                      </div>
                    </div>
                    {flight.returnFlight && (
                      <div className="flight-card-schedule" style={{ gridColumn: "1 / -1", paddingTop: 8, borderTop: "1px solid var(--border-color, #e5e7eb)" }}>
                        <div className="sched-node">
                          <span className="sched-time">{flight.returnFlight.departure}</span>
                          <span className="sched-code">{flight.returnFlight.from}</span>
                        </div>
                        <div className="sched-mid"><span className="sched-duration">Return · {flight.returnFlight.date}</span><div className="flight-track-line"><span className="track-dot" /><div className="track-bar" /><Plane size={15} className="plane-mini-icon" /><div className="track-bar" /><span className="track-dot" /></div><span className="stops-sub-label">{flight.returnFlight.flightNumber}</span></div>
                        <div className="sched-node text-right"><span className="sched-time">{flight.returnFlight.arrival}</span><span className="sched-code">{flight.returnFlight.to}</span></div>
                      </div>
                    )}

                    {/* Inclusions & Amenities */}
                    {!flight.isLiveOffer && <div className="flight-amenities-col">
                      <span className="amenity-item"><Luggage size={13} /> 15 kg check-in</span>
                      <span className="amenity-item"><Coffee size={13} /> Complimentary meal</span>
                      <span className="refundable-tag">Free Cancellation available</span>
                    </div>}

                    {/* Price & Action Right */}
                    <div className="flight-card-action">
                      <div className="price-stack">
                        <span className="price-small-label">Per Traveler</span>
                        <strong className="price-large">{new Intl.NumberFormat(undefined, { style: "currency", currency: flight.currency || "INR", maximumFractionDigits: 0 }).format(flight.price)}</strong>
                      </div>

                      <button
                        type="button"
                        className="btn btn-secondary compare-flight-btn"
                        onClick={() => toggleCompare(flight.id)}
                        aria-pressed={compareIds.includes(flight.id)}
                        disabled={!compareIds.includes(flight.id) && compareIds.length >= 3}
                        title={!compareIds.includes(flight.id) && compareIds.length >= 3 ? "Compare up to three flights" : undefined}
                      >
                        {compareIds.includes(flight.id) ? "Remove compare" : "Compare"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary compare-flight-btn"
                        onClick={() => toggleSaved(flight, search, dataSource)}
                        aria-pressed={isSaved(flight, search)}
                      >
                        <Bookmark size={14} /> {isSaved(flight, search) ? "Saved fare" : "Track fare"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary select-flight-btn"
                        onClick={() => handleSelectFlight(flight)}
                      >
                        <span>Select</span>
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {compareFlights.length > 0 && (
              <section className="flight-comparison-panel" aria-labelledby="flight-comparison-title">
                <div className="flight-comparison-header">
                  <div>
                    <h2 id="flight-comparison-title">Compare flights</h2>
                    <p>{compareFlights.length} of 3 flights selected</p>
                  </div>
                  <div className="flight-comparison-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setComparisonOpen((open) => !open)}
                      disabled={compareFlights.length < 2}
                      aria-expanded={comparisonOpen}
                    >
                      {comparisonOpen ? "Hide comparison" : "Compare selected"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setCompareIds([]);
                        setComparisonOpen(false);
                      }}
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {compareFlights.length < 2 && (
                  <p className="flight-comparison-hint" role="status">
                    {availableFlights.length < 2
                      ? "Only one flight option is available, so there’s nothing to compare yet. Change your search to find another option."
                      : "Select one more flight with its Compare button to see the comparison."}
                  </p>
                )}

                {comparisonOpen && (
                  <div className="flight-comparison-table-wrap">
                    <table className="flight-comparison-table">
                      <thead>
                        <tr>
                          <th scope="col">Details</th>
                          {compareFlights.map((flight) => (
                            <th scope="col" key={flight.id}>
                              {flight.airline}<small>{flight.flightNumber}</small>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <th scope="row">Price per traveler</th>
                          {compareFlights.map((flight) => (
                            <td key={flight.id}>{new Intl.NumberFormat(undefined, { style: "currency", currency: flight.currency || "INR", maximumFractionDigits: 0 }).format(flight.price)}</td>
                          ))}
                        </tr>
                        <tr>
                          <th scope="row">Stops</th>
                          {compareFlights.map((flight) => (
                            <td key={flight.id}>{flight.stops === 0 ? "Non-stop" : `${flight.stops} ${flight.stops === 1 ? "stop" : "stops"}`}</td>
                          ))}
                        </tr>
                        <tr>
                          <th scope="row">Duration</th>
                          {compareFlights.map((flight) => <td key={flight.id}>{flight.duration}</td>)}
                        </tr>
                        <tr>
                          <th scope="row">Departure</th>
                          {compareFlights.map((flight) => <td key={flight.id}>{flight.departure} ({flight.from})</td>)}
                        </tr>
                        <tr>
                          <th scope="row">Refundable</th>
                          {compareFlights.map((flight) => <td key={flight.id}>{flight.isLiveOffer ? "Check fare rules" : flight.refundable ? "Yes (demo)" : "No (demo)"}</td>)}
                        </tr>
                        <tr>
                          <th scope="row">Choose</th>
                          {compareFlights.map((flight) => (
                            <td key={flight.id}>
                              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleSelectFlight(flight)}>Select</button>
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
