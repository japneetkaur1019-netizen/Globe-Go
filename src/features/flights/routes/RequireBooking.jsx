import { Navigate, Outlet } from "react-router-dom";
import { useFlightBooking } from "../context/useFlightBooking.js";
import { getBookingRedirect } from "../flightReducer.js";

export default function RequireBooking({ need = "flight" }) {
  const { state } = useFlightBooking();
  const redirect = getBookingRedirect(state, need);
  return redirect ? <Navigate to={redirect} replace /> : <Outlet />;
}
