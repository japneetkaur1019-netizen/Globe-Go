// PassengerDetails component for collecting passenger information
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, UserRound, Trash2 } from "lucide-react";
import { useFlightBooking } from "../context/useFlightBooking.js";
import { getPassengerCount } from "../flightReducer.js";
import { validatePassengers } from "../utils/passengerValidation.js";
import "./PassengerDetails.css";

const createPassenger = (type) => ({ id: crypto.randomUUID(), type, firstName: "", lastName: "", age: "", gender: "" });

export default function PassengerDetails() {
  const navigate = useNavigate();
  const { state, dispatch } = useFlightBooking();
  const passengerCount = getPassengerCount(state.search);
  const adults = Number(state.search?.adults ?? 1);
  const [passengers, setPassengers] = useState(() =>
    Array.from({ length: passengerCount }, (_, index) => ({
      ...(state.passengers[index] || createPassenger(index < adults ? "Adult" : "Child")),
      type: index < adults ? "Adult" : "Child",
    }))
  );
  const [errors, setErrors] = useState({});

  const updatePassenger = (index, field, value) => {
    setPassengers((current) => current.map((passenger, i) => i === index ? { ...passenger, [field]: value } : passenger));
    setErrors((current) => ({ ...current, [`${index}-${field}`]: "" }));
  };

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = validatePassengers(passengers, state.search);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    dispatch({ type: "SET_PASSENGERS", payload: passengers });
    navigate("/flights/seats");
  };

  return (
    <div className="passenger-page">
      <div className="passenger-container">
        <header className="passenger-header">
          <span className="flight-label">Passenger information</span>
          <h1>Who’s traveling?</h1>
          <p>Add each traveler’s details as they appear on their government ID.</p>
        </header>
        <form noValidate onSubmit={submit}>
          <section className="passenger-section">
            <h2>Traveler details</h2>
            <p className="section-description">We need details for all {passengerCount} travelers selected in your search.</p>
            {errors.passengerCount && <p className="field-error" role="alert">{errors.passengerCount}</p>}
            {passengers.map((passenger, index) => (
              <div className="passenger-form-card" key={passenger.id}>
                <div className="passenger-card-header">
                  <div className="passenger-card-title"><UserRound size={20} /><h4>Passenger {index + 1}</h4></div>
                  {passengers.length > 1 && <button className="btn-secondary" type="button" aria-label={`Remove passenger ${index + 1}`} onClick={() => setPassengers((current) => current.filter((_, i) => i !== index))}><Trash2 size={15} /> Remove</button>}
                </div>
                <div className="passenger-grid">
                  {[['firstName', 'First name'], ['lastName', 'Last name'], ['age', 'Age']].map(([field, label]) => (
                    <div className="form-group" key={field}>
                      <label htmlFor={`${passenger.id}-${field}`}>{label}</label>
                      <input id={`${passenger.id}-${field}`} type={field === 'age' ? 'number' : 'text'} required min={field === 'age' ? (index < adults ? 12 : 2) : undefined} max={field === 'age' ? (index < adults ? 120 : 11) : undefined} step={field === 'age' ? 1 : undefined} autoComplete={field === 'firstName' ? 'given-name' : field === 'lastName' ? 'family-name' : 'off'} value={passenger[field] || ''} onChange={(event) => updatePassenger(index, field, event.target.value)} aria-invalid={Boolean(errors[`${index}-${field}`])} aria-describedby={errors[`${index}-${field}`] ? `${passenger.id}-${field}-error` : undefined} />
                      {errors[`${index}-${field}`] && <span id={`${passenger.id}-${field}-error`} className="field-error" role="alert">{errors[`${index}-${field}`]}</span>}
                    </div>
                  ))}
                  <div className="form-group">
                    <label htmlFor={`${passenger.id}-gender`}>Gender</label>
                    <select id={`${passenger.id}-gender`} value={passenger.gender || ''} onChange={(event) => updatePassenger(index, 'gender', event.target.value)}>
                      <option value="">Select</option><option value="Female">Female</option><option value="Male">Male</option><option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
            <p className="section-description">Adult travelers must be 12 or older. Child travelers must be 2–11.</p>
            <div className="passenger-actions">
              <button className="btn-secondary" type="button" disabled={passengers.length >= passengerCount} onClick={() => setPassengers((current) => current.length < passengerCount ? [...current, createPassenger()] : current)}>+ Add passenger</button>
              <button className="btn-primary" type="submit">Continue to seats <ArrowRight size={16} /></button>
            </div>
          </section>
        </form>
      </div>
    </div>
  );
}
