import { useReducer } from "react";
import FlightBookingState from "./FlightBookingState.js";

import {
  initialState,
  flightReducer
} from "../flightReducer.js";

export function FlightBookingProvider({ children }) {

  const [state, dispatch] = useReducer(
    flightReducer,
    initialState
  );

  return (
    <FlightBookingState.Provider
      value={{ state, dispatch }}
    >
      {children}
    </FlightBookingState.Provider>
  );
}
