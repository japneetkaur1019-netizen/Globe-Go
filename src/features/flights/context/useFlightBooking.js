import { useContext } from 'react';
import FlightBookingState from './FlightBookingState.js';

export function useFlightBooking() {
  const context = useContext(FlightBookingState);
  if (!context) throw new Error('useFlightBooking must be used inside FlightBookingProvider');
  return context;
}
