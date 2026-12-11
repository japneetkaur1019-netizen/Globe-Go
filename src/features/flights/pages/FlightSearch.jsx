import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Plane,
  Calendar,
  Users,
  ArrowRightLeft,
  Search,
  MapPin,
  ShieldCheck,
  Award,
  TrendingDown,
  Clock
} from "lucide-react";
import airports from "../data/airports.js";
import { useFlightBooking } from "../context/useFlightBooking.js";
import { validateFlightSearch } from "../utils/flightSearchValidation.js";
import "./FlightSearch.css";

function localDateValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const POPULAR_ROUTES = [
  { fromCode: "DEL", fromCity: "Delhi", toCode: "BOM", toCity: "Mumbai", price: 5420, airline: "IndiGo", duration: "2h 10m" },
  { fromCode: "DEL", fromCity: "Delhi", toCode: "BLR", toCity: "Bengaluru", price: 7200, airline: "Air India", duration: "2h 45m" },
  { fromCode: "BOM", fromCity: "Mumbai", toCode: "GOI", toCity: "Goa", price: 3890, airline: "Akasa Air", duration: "1h 15m" },
  { fromCode: "DEL", fromCity: "Delhi", toCode: "DXB", toCity: "Dubai", price: 18500, airline: "Emirates", duration: "3h 50m" },
  { fromCode: "BOM", fromCity: "Mumbai", toCode: "SIN", toCity: "Singapore", price: 22400, airline: "Singapore Air", duration: "5h 20m" },
  { fromCode: "DEL", fromCity: "Delhi", toCode: "HND", toCity: "Tokyo", price: 38900, airline: "ANA / Air India", duration: "7h 45m" },
];

export default function FlightSearch() {
  const navigate = useNavigate();
  const location = useLocation();
  const { state, dispatch } = useFlightBooking();

  // Find default airports
  const defaultOrigin = airports.find((a) => a.code === "DEL") || airports[0];
  const defaultDestination = airports.find((a) => a.code === "BOM") || airports[1];
  const locationState = location.state || {};
  const locationSearch = locationState.travelSearch;
  const prefillQuery = locationState.prefillDestination?.trim().toLowerCase();
  const prefilledDestination = prefillQuery && airports.find((a) =>
    a.code.toLowerCase() === prefillQuery ||
    a.city.toLowerCase().includes(prefillQuery) ||
    prefillQuery.includes(a.city.toLowerCase()) ||
    a.country.toLowerCase().includes(prefillQuery)
  );

  const [tripType, setTripType] = useState(locationSearch ? "round-trip" : state.search?.tripType || "round-trip");
  const [origin, setOrigin] = useState(state.search?.origin || defaultOrigin);
  const [destination, setDestination] = useState(locationState.prefillDestination ? prefilledDestination || null : state.search?.destination || defaultDestination);

  const [originQuery, setOriginQuery] = useState(state.search?.origin?.city || defaultOrigin.city);
  const [destinationQuery, setDestinationQuery] = useState(prefilledDestination ? `${prefilledDestination.city} (${prefilledDestination.code})` : locationState.prefillDestination || state.search?.destination?.city || defaultDestination.city);
  const [showOriginDropdown, setShowOriginDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);
  const [activeOriginIndex, setActiveOriginIndex] = useState(-1);
  const [activeDestIndex, setActiveDestIndex] = useState(-1);

  // Set default dates: depart next week, return in 2 weeks
  const [defaultDates] = useState(() => {
    const nextWeekDate = new Date();
    nextWeekDate.setDate(nextWeekDate.getDate() + 7);
    const returnDateDefault = new Date();
    returnDateDefault.setDate(returnDateDefault.getDate() + 14);
    return { depart: localDateValue(nextWeekDate), return: localDateValue(returnDateDefault) };
  });

  const [departDate, setDepartDate] = useState(locationSearch?.startDate || state.search?.departDate || defaultDates.depart);
  const [returnDate, setReturnDate] = useState(locationSearch?.endDate || state.search?.returnDate || defaultDates.return);

  const [adults, setAdults] = useState(Number(locationSearch?.guests) || state.search?.adults || 1);
  const [children, setChildren] = useState(locationSearch ? 0 : state.search?.children || 0);
  const [cabin, setCabin] = useState(state.search?.cabin || "Economy");
  const [showPassengerModal, setShowPassengerModal] = useState(false);
  const [error, setError] = useState(locationState.prefillDestination && !prefilledDestination
    ? "Please select a destination airport from the suggestions."
    : "");

  const filteredOriginAirports = airports.filter(
    (a) =>
      a.city.toLowerCase().includes(originQuery.toLowerCase()) ||
      a.code.toLowerCase().includes(originQuery.toLowerCase()) ||
      a.name.toLowerCase().includes(originQuery.toLowerCase())
  );

  const filteredDestAirports = airports.filter(
    (a) =>
      a.city.toLowerCase().includes(destinationQuery.toLowerCase()) ||
      a.code.toLowerCase().includes(destinationQuery.toLowerCase()) ||
      a.name.toLowerCase().includes(destinationQuery.toLowerCase())
  );

  const handleSwapAirports = () => {
    const tempAirport = origin;
    const tempQuery = originQuery;
    setOrigin(destination);
    setOriginQuery(destinationQuery);
    setDestination(tempAirport);
    setDestinationQuery(tempQuery);
  };

  const selectPopularRoute = (route) => {
    const orig = airports.find((a) => a.code === route.fromCode) || {
      code: route.fromCode,
      city: route.fromCity,
      name: `${route.fromCity} Airport`,
      country: "India"
    };
    const dest = airports.find((a) => a.code === route.toCode) || {
      code: route.toCode,
      city: route.toCity,
      name: `${route.toCity} Airport`,
      country: "International"
    };
    setOrigin(orig);
    setOriginQuery(`${orig.city} (${orig.code})`);
    setDestination(dest);
    setDestinationQuery(`${dest.city} (${dest.code})`);
  };

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    const validationError = validateFlightSearch({ origin, destination, tripType, departDate, returnDate, adults, children });
    setError(validationError);
    if (validationError) {
      return;
    }

    dispatch({
      type: "SET_SEARCH",
      payload: {
        tripType,
        origin,
        destination,
        departDate,
        returnDate: tripType === "one-way" ? "" : returnDate,
        adults,
        children,
        infants: 0,
        cabin
      }
    });

    navigate("/flights/results");
  };

  return (
    <div className="flight-search-page">
      <div className="flight-search-container">

        {/* Hero Section */}
        <section className="flight-hero-card">
          <div className="flight-hero-overlay">
            <div className="flight-hero-eyebrow">
              <Plane size={15} />
              <span>GLOBAL FLIGHT SEARCH &amp; INSTANT SEAT BOOKING</span>
            </div>

            <h1>Where will you fly next?</h1>
            <p>
              Compare verified airline fares, pick your favorite aircraft seat with interactive 3D cabin maps, and enjoy member privileges.
            </p>

            <div className="flight-perks-row">
              <div className="flight-perk"><ShieldCheck size={16} /> 100% Verified Airlines</div>
              <div className="flight-perk"><Award size={16} /> Zero Hidden Booking Fees</div>
              <div className="flight-perk"><TrendingDown size={16} /> Best Price Guaranteed</div>
            </div>
          </div>
        </section>


        {/* Main Search Widget Card */}
        <div className="flight-widget-card card">
          {/* Trip Type Tabs */}
          <div className="trip-type-row">
            <div className="trip-tabs-group">
              <button
                type="button"
                className={`trip-tab-btn${tripType === "round-trip" ? " active" : ""}`}
                aria-pressed={tripType === "round-trip"}
                onClick={() => setTripType("round-trip")}
              >
                Round Trip
              </button>
              <button
                type="button"
                className={`trip-tab-btn${tripType === "one-way" ? " active" : ""}`}
                aria-pressed={tripType === "one-way"}
                onClick={() => setTripType("one-way")}
              >
                One Way
              </button>
            </div>

            <div className="cabin-select-wrap">
              <select
                value={cabin}
                onChange={(e) => setCabin(e.target.value)}
                className="cabin-select"
                aria-label="Cabin Class"
              >
                <option value="Economy">Economy</option>
                <option value="Premium Economy">Premium Economy</option>
                <option value="Business">Business Class</option>
                <option value="First">First Class</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="search-error-alert" role="alert">
              <span>{error}</span>
            </div>
          )}

          {/* Search Inputs Grid */}
          <form onSubmit={handleSearch} className="flight-search-form">
            <div className="airports-grid-row">
              {/* Origin Field */}
              <div className="airport-input-box">
                <label htmlFor="flight-origin"><MapPin size={15} /> Flying From</label>
                <input
                  id="flight-origin"
                  type="text"
                  value={originQuery}
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={showOriginDropdown}
                  aria-controls="origin-airport-options"
                  aria-activedescendant={showOriginDropdown && activeOriginIndex >= 0 && filteredOriginAirports.length ? `origin-option-${activeOriginIndex}` : undefined}
                  onChange={(e) => {
                    setOriginQuery(e.target.value);
                    setOrigin(null);
                    setActiveOriginIndex(-1);
                    setShowOriginDropdown(true);
                  }}
                  onKeyDown={(e) => {
                    const options = filteredOriginAirports.slice(0, 6);
                    if (e.key === "ArrowDown" && options.length) {
                      e.preventDefault();
                      setShowOriginDropdown(true);
                      setActiveOriginIndex((index) => Math.min(index + 1, options.length - 1));
                    } else if (e.key === "ArrowUp" && options.length) {
                      e.preventDefault();
                      setActiveOriginIndex((index) => Math.max(index - 1, 0));
                    } else if (e.key === "Enter" && showOriginDropdown && options[activeOriginIndex]) {
                      e.preventDefault();
                      const airport = options[activeOriginIndex];
                      setOrigin(airport);
                      setOriginQuery(`${airport.city} (${airport.code})`);
                      setShowOriginDropdown(false);
                    } else if (e.key === "Escape") setShowOriginDropdown(false);
                  }}
                  onFocus={() => setShowOriginDropdown(true)}
                  placeholder="City or Airport (e.g. Delhi, DEL)"
                />
                {origin && <span className="airport-tag-pill">{origin.code}</span>}

                {showOriginDropdown && (
                  <div className="airports-dropdown card" id="origin-airport-options" role="listbox" aria-label="Departure airports">
                    {filteredOriginAirports.slice(0, 6).map((a, index) => (
                      <div
                        key={a.code}
                        id={`origin-option-${index}`}
                        role="option"
                        aria-selected={index === activeOriginIndex}
                        className="airport-drop-item"
                        onClick={() => {
                          setOrigin(a);
                          setOriginQuery(`${a.city} (${a.code})`);
                          setShowOriginDropdown(false);
                        }}
                      >
                        <div className="drop-item-main">
                          <strong>{a.city}</strong>
                          <span>{a.name}</span>
                        </div>
                        <span className="drop-code">{a.code}</span>
                      </div>
                    ))}
                    {filteredOriginAirports.length === 0 && <div className="airport-drop-empty" role="option" aria-disabled="true">No airports found</div>}
                  </div>
                )}
              </div>

              {/* Swap Button */}
              <div className="swap-btn-wrap">
                <button
                  type="button"
                  className="swap-airports-btn"
                  onClick={handleSwapAirports}
                  title="Swap Origin & Destination"
                  aria-label="Swap origin and destination airports"
                >
                  <ArrowRightLeft size={16} />
                </button>
              </div>

              {/* Destination Field */}
              <div className="airport-input-box">
                <label htmlFor="flight-destination"><MapPin size={15} /> Flying To</label>
                <input
                  id="flight-destination"
                  type="text"
                  value={destinationQuery}
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={showDestDropdown}
                  aria-controls="destination-airport-options"
                  aria-activedescendant={showDestDropdown && activeDestIndex >= 0 && filteredDestAirports.length ? `destination-option-${activeDestIndex}` : undefined}
                  onChange={(e) => {
                    setDestinationQuery(e.target.value);
                    setDestination(null);
                    setActiveDestIndex(-1);
                    setShowDestDropdown(true);
                  }}
                  onKeyDown={(e) => {
                    const options = filteredDestAirports.slice(0, 6);
                    if (e.key === "ArrowDown" && options.length) {
                      e.preventDefault();
                      setShowDestDropdown(true);
                      setActiveDestIndex((index) => Math.min(index + 1, options.length - 1));
                    } else if (e.key === "ArrowUp" && options.length) {
                      e.preventDefault();
                      setActiveDestIndex((index) => Math.max(index - 1, 0));
                    } else if (e.key === "Enter" && showDestDropdown && options[activeDestIndex]) {
                      e.preventDefault();
                      const airport = options[activeDestIndex];
                      setDestination(airport);
                      setDestinationQuery(`${airport.city} (${airport.code})`);
                      setShowDestDropdown(false);
                    } else if (e.key === "Escape") setShowDestDropdown(false);
                  }}
                  onFocus={() => setShowDestDropdown(true)}
                  placeholder="City or Airport (e.g. Mumbai, Tokyo, Dubai)"
                />
                {destination && <span className="airport-tag-pill">{destination.code}</span>}

                {showDestDropdown && (
                  <div className="airports-dropdown card" id="destination-airport-options" role="listbox" aria-label="Destination airports">
                    {filteredDestAirports.slice(0, 6).map((a, index) => (
                      <div
                        key={a.code}
                        id={`destination-option-${index}`}
                        role="option"
                        aria-selected={index === activeDestIndex}
                        className="airport-drop-item"
                        onClick={() => {
                          setDestination(a);
                          setDestinationQuery(`${a.city} (${a.code})`);
                          setShowDestDropdown(false);
                        }}
                      >
                        <div className="drop-item-main">
                          <strong>{a.city}</strong>
                          <span>{a.name}</span>
                        </div>
                        <span className="drop-code">{a.code}</span>
                      </div>
                    ))}
                    {filteredDestAirports.length === 0 && <div className="airport-drop-empty" role="option" aria-disabled="true">No airports found</div>}
                  </div>
                )}
              </div>
            </div>

            {/* Dates & Passengers Row */}
            <div className="dates-passengers-grid">
              {/* Depart Date */}
              <div className="form-input-field">
                <label htmlFor="flight-depart-date"><Calendar size={15} /> Departure Date</label>
                <input
                  id="flight-depart-date"
                  type="date"
                  value={departDate}
                  min={localDateValue()}
                  onChange={(e) => setDepartDate(e.target.value)}
                />
              </div>

              {/* Return Date */}
              {tripType === "round-trip" && (
                <div className="form-input-field">
                  <label htmlFor="flight-return-date"><Calendar size={15} /> Return Date</label>
                  <input
                    id="flight-return-date"
                    type="date"
                    value={returnDate}
                    min={departDate || localDateValue()}
                    onChange={(e) => setReturnDate(e.target.value)}
                  />
                </div>
              )}

              {/* Passenger Selector */}
              <div className="form-input-field passenger-field-wrap">
                <span className="form-field-label"><Users size={15} /> Travelers</span>
                <button
                  type="button"
                  className="passenger-summary-btn"
                  aria-expanded={showPassengerModal}
                  aria-controls="flight-passenger-popover"
                  onClick={() => setShowPassengerModal(!showPassengerModal)}
                >
                  <span>{adults + children} Traveler{(adults + children) > 1 ? "s" : ""}</span>
                  <span className="cabin-badge-small">{cabin}</span>
                </button>

                {showPassengerModal && (
                  <div className="passengers-popover card" id="flight-passenger-popover" role="group" aria-label="Choose travelers">
                    <div className="counter-row">
                      <div>
                        <strong>Adults</strong>
                        <span>Age 12+ years</span>
                      </div>
                      <div className="counter-controls">
                        <button
                          type="button"
                          aria-label="Remove one adult"
                          disabled={adults <= 1}
                          onClick={() => setAdults(Math.max(1, adults - 1))}
                        >
                          -
                        </button>
                        <span>{adults}</span>
                        <button
                          type="button"
                          aria-label="Add one adult"
                          disabled={adults + children >= 9}
                          onClick={() => setAdults(adults + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="counter-row">
                      <div>
                        <strong>Children</strong>
                        <span>Age 2-11 years</span>
                      </div>
                      <div className="counter-controls">
                        <button
                          type="button"
                          aria-label="Remove one child"
                          disabled={children <= 0}
                          onClick={() => setChildren(Math.max(0, children - 1))}
                        >
                          -
                        </button>
                        <span>{children}</span>
                        <button
                          type="button"
                          aria-label="Add one child"
                          disabled={children >= 6 || adults + children >= 9}
                          onClick={() => setChildren(children + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-primary btn-block popover-done-btn"
                      onClick={() => setShowPassengerModal(false)}
                    >
                      Done
                    </button>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="form-submit-col">
                <button type="submit" className="btn-search-flights">
                  <Search size={18} />
                  <span>Search Flights</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Popular Routes Section */}
        <section className="popular-routes-section">
          <div className="section-title-wrap">
            <div>
              <span className="section-eyebrow">TRENDING FLIGHTS</span>
              <h2>Popular Non-Stop &amp; Direct Routes</h2>
            </div>
            <span className="section-hint">Click any deal to auto-fill search</span>
          </div>

          <div className="popular-routes-grid">
            {POPULAR_ROUTES.map((route, i) => (
              <div
                className="popular-route-card card"
                key={i}
                onClick={() => selectPopularRoute(route)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    selectPopularRoute(route);
                  }
                }}
              >
                <div className="route-card-top">
                  <div className="route-cities">
                    <strong>{route.fromCity}</strong>
                    <ArrowRightLeft size={13} className="route-arrow-icon" />
                    <strong>{route.toCity}</strong>
                  </div>
                  <span className="route-duration"><Clock size={12} /> {route.duration}</span>
                </div>

                <div className="route-card-bottom">
                  <div className="airline-meta">
                    <span className="airline-name">{route.airline}</span>
                    <span className="code-pair">{route.fromCode} ➔ {route.toCode}</span>
                  </div>
                  <div className="price-tag">
                    <span className="from-text">from</span>
                    <strong>₹{route.price.toLocaleString("en-IN")}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}
