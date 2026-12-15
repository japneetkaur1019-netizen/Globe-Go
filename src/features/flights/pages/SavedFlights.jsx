import { Link } from "react-router-dom";
import { ArrowRight, Bell, Plane, Trash2 } from "lucide-react";
import { useFlightWatchlist, formatFlightPrice } from "../hooks/useFlightWatchlist.js";
import "./SavedFlights.css";

export default function SavedFlights() {
  const { savedFlights, removeSaved, setTargetPrice } = useFlightWatchlist();

  return (
    <main className="saved-flights-page">
      <div className="saved-flights-container">
        <header className="saved-flights-heading">
          <span className="saved-flights-eyebrow"><Bell size={15} /> FLIGHT PRICE WATCH</span>
          <h1>Saved flights & fare targets</h1>
          <p>Keep options in one place. When you search the same route and date again, saved fares refresh and your target status updates.</p>
        </header>

        {savedFlights.length === 0 ? (
          <section className="saved-flights-empty card">
            <div className="saved-flights-empty-icon"><Plane size={26} /></div>
            <h2>No flights saved yet</h2>
            <p>Save a flight from the results page to keep track of its fare.</p>
            <Link className="btn btn-primary" to="/flights">Search flights <ArrowRight size={15} /></Link>
          </section>
        ) : (
          <div className="saved-flights-list">
            {savedFlights.map((flight) => {
              const target = Number(flight.targetPrice);
              const hasTarget = Number.isFinite(target) && target > 0;
              const targetReached = hasTarget && flight.currentPrice <= target;
              const change = flight.currentPrice - flight.initialPrice;
              return (
                <article className="saved-flight-card card" key={flight.key}>
                  <div className="saved-flight-main">
                    <div className="saved-flight-airline-mark">{flight.airline.slice(0, 2).toUpperCase()}</div>
                    <div>
                      <h2>{flight.route}</h2>
                      <p>{flight.airline} · {flight.flightNumber} · {flight.cabin}</p>
                      <p>{flight.departDate || "Date not set"}{flight.returnDate ? ` · Return ${flight.returnDate}` : ""} · Departs {flight.departure}</p>
                    </div>
                  </div>
                  <div className="saved-flight-price-grid">
                    <div><span>Current fare</span><strong>{formatFlightPrice(flight.currentPrice, flight.currency)}</strong></div>
                    <div><span>Since saved</span><strong className={change < 0 ? "fare-down" : change > 0 ? "fare-up" : ""}>{change === 0 ? "No change yet" : `${change < 0 ? "↓ " : "↑ "}${formatFlightPrice(Math.abs(change), flight.currency)}`}</strong></div>
                    <div><span>Lowest seen</span><strong>{formatFlightPrice(flight.lowestPrice, flight.currency)}</strong></div>
                  </div>
                  <div className="saved-flight-footer">
                    <label className="fare-target-field">
                      <span>Alert me at or below</span>
                      <div className="fare-target-input-wrap">
                        <span>{flight.currency === "INR" ? "₹" : flight.currency}</span>
                        <input
                          type="number"
                          min="1"
                          step="100"
                          value={flight.targetPrice}
                          onChange={(event) => setTargetPrice(flight.key, event.target.value)}
                          placeholder="Set a target fare"
                          aria-label={`Target fare for ${flight.airline} ${flight.flightNumber}`}
                        />
                      </div>
                    </label>
                    <p className={`fare-target-status${targetReached ? " reached" : ""}`} role="status">
                      {targetReached ? "Target reached on the latest search" : hasTarget ? "We’ll check when you search this route again" : "Set a target to track a fare goal"}
                    </p>
                    <button className="btn btn-secondary saved-flight-remove" type="button" onClick={() => removeSaved(flight.key)}>
                      <Trash2 size={15} /> Remove
                    </button>
                  </div>
                  <small className="saved-flight-checked">{flight.source === "ignav" ? "Live fare data" : "Demo estimate"} · Last checked {new Date(flight.lastChecked).toLocaleString()}</small>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
