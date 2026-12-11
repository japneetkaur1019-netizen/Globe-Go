import { afterEach, describe, expect, it, vi } from 'vitest';
import { useEffect } from 'react';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { FlightBookingProvider } from '../../../src/features/flights/context/FlightBookingContext.jsx';
import { useFlightBooking } from '../../../src/features/flights/context/useFlightBooking.js';
import FlightSearch from '../../../src/features/flights/pages/FlightSearch.jsx';
import FlightResults from '../../../src/features/flights/pages/FlightResults.jsx';
import Payment from '../../../src/features/flights/pages/Payment.jsx';
import BookingConfirmation from '../../../src/features/flights/pages/BookingConfirmation.jsx';
import { AppProvider } from '../../../src/context/AppContext.jsx';
import { getBookingReference } from '../../../src/features/flights/utils/bookingReference.js';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function LocationProbe() {
  const location = useLocation();
  return <p>Current route: {location.pathname}</p>;
}

function renderSearch(initialEntry = '/flights') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <FlightBookingProvider>
        <Routes>
          <Route path="/flights" element={<FlightSearch />} />
          <Route path="/flights/results" element={<LocationProbe />} />
        </Routes>
      </FlightBookingProvider>
    </MemoryRouter>,
  );
}

describe('flight search UI', () => {
  it('reports an airport selection error instead of submitting stale text', async () => {
    const user = userEvent.setup();
    renderSearch();
    await user.clear(screen.getByRole('combobox', { name: /flying from/i }));
    await user.type(screen.getByRole('combobox', { name: /flying from/i }), 'Not an airport');
    await user.click(screen.getByRole('button', { name: /search flights/i }));
    expect(screen.getByRole('alert').textContent).toMatch(/select a departure airport/i);
  });

  it('selects destination suggestions with arrow keys and enter', async () => {
    const user = userEvent.setup();
    renderSearch();
    const destination = screen.getByRole('combobox', { name: /flying to/i });
    await user.clear(destination);
    await user.type(destination, 'Tokyo');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(destination.value).toBe('Tokyo (HND)');
    expect(destination.getAttribute('aria-expanded')).toBe('false');
  });

  it('submits a valid one-way search and navigates to results', async () => {
    const user = userEvent.setup();
    renderSearch();
    await user.click(screen.getByRole('button', { name: 'One Way' }));
    await user.click(screen.getByRole('button', { name: /search flights/i }));
    expect(await screen.findByText('Current route: /flights/results')).not.toBeNull();
  });
});

function SeedSearch() {
  const { dispatch } = useFlightBooking();
  useEffect(() => {
    dispatch({
      type: 'SET_SEARCH',
      payload: {
        origin: { code: 'DEL', city: 'Delhi' },
        destination: { code: 'BOM', city: 'Mumbai' },
        departDate: '2099-01-10',
        returnDate: '',
        tripType: 'one-way',
        adults: 1,
        children: 0,
        cabin: 'Economy',
      },
    });
  }, [dispatch]);
  return null;
}

describe('flight results UI', () => {
  it('announces API failure and lets the user retry', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: false,
      status: 503,
      json: async () => ({ error: 'Flight service is unavailable.' }),
    }));
    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter initialEntries={['/flights/results']}>
        <FlightBookingProvider>
          <SeedSearch />
          <Routes><Route path="/flights/results" element={<FlightResults />} /></Routes>
        </FlightBookingProvider>
      </MemoryRouter>,
    );

    expect((await screen.findByRole('alert')).textContent).toMatch(/service is unavailable/i);
    await userEvent.click(screen.getAllByRole('button', { name: /retry search/i })[0]);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });
});

function SeedCompletedBooking({ referenceOverride }) {
  const { state, dispatch } = useFlightBooking();
  const navigate = useNavigate();
  useEffect(() => {
    const search = {
      origin: { code: 'DEL', city: 'Delhi' },
      destination: { code: 'BOM', city: 'Mumbai', country: 'India' },
      departDate: '2099-01-10', returnDate: '', tripType: 'one-way', adults: 1, children: 0, cabin: 'Economy',
    };
    const flight = { id: 'demo-flight', airline: 'IndiGo', flightNumber: '6E-200', from: 'DEL', to: 'BOM', departure: '10:00', arrival: '12:00', price: 5000, duration: '2h', stops: 0 };
    const passengers = [{ id: 'p1', firstName: 'Asha', lastName: 'Rao', age: '32', type: 'Adult' }];
    const reference = getBookingReference({ flightId: flight.id, departDate: search.departDate, passengerCount: passengers.length });
    dispatch({ type: 'SET_SEARCH', payload: search });
    dispatch({ type: 'SELECT_FLIGHT', payload: flight });
    dispatch({ type: 'SET_PASSENGERS', payload: passengers });
    dispatch({ type: 'SET_PAYMENT', payload: { status: 'completed', flightId: flight.id } });
    dispatch({ type: 'SET_BOOKING', payload: { reference, flightId: flight.id, status: 'confirmed' } });
  }, [dispatch]);
  useEffect(() => {
    if (state.booking?.reference) navigate(`/flights/confirmation/${referenceOverride || state.booking.reference}`, { replace: true });
  }, [navigate, referenceOverride, state.booking?.reference]);
  return <p>Preparing booking</p>;
}

describe('dynamic flight confirmation route', () => {
  it('reads a matching booking reference from the route', async () => {
    const expected = getBookingReference({ flightId: 'demo-flight', departDate: '2099-01-10', passengerCount: 1 });
    render(
      <MemoryRouter initialEntries={['/seed']}>
        <AppProvider>
          <FlightBookingProvider>
            <Routes>
              <Route path="/seed" element={<SeedCompletedBooking />} />
              <Route path="/flights/confirmation/:reference" element={<BookingConfirmation />} />
              <Route path="/flights/confirmation" element={<LocationProbe />} />
            </Routes>
          </FlightBookingProvider>
        </AppProvider>
      </MemoryRouter>,
    );
    expect(await screen.findByText(expected)).not.toBeNull();
  });

  it('redirects when the route reference does not match the current booking', async () => {
    render(
      <MemoryRouter initialEntries={['/seed']}>
        <AppProvider>
          <FlightBookingProvider>
            <Routes>
              <Route path="/seed" element={<SeedCompletedBooking referenceOverride="GG-000000" />} />
              <Route path="/flights/confirmation/:reference" element={<BookingConfirmation />} />
              <Route path="/flights/confirmation" element={<LocationProbe />} />
            </Routes>
          </FlightBookingProvider>
        </AppProvider>
      </MemoryRouter>,
    );
    expect(await screen.findByText('Current route: /flights/confirmation')).not.toBeNull();
  });
});

function SeedPayment() {
  const { dispatch } = useFlightBooking();
  useEffect(() => {
    dispatch({ type: 'SET_SEARCH', payload: { origin: { code: 'DEL', city: 'Delhi' }, destination: { code: 'BOM', city: 'Mumbai' }, departDate: '2099-01-10', tripType: 'one-way', adults: 1, children: 0, cabin: 'Economy' } });
    dispatch({ type: 'SELECT_FLIGHT', payload: { id: 'payment-flight', airline: 'IndiGo', flightNumber: '6E-200', price: 5000 } });
    dispatch({ type: 'SET_PASSENGERS', payload: [{ id: 'p1', firstName: 'Asha', lastName: 'Rao', age: '32' }] });
  }, [dispatch]);
  return null;
}

describe('payment method UI', () => {
  it('requires a bank selection before the demo net banking flow can continue', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/payment']}>
        <FlightBookingProvider>
          <SeedPayment />
          <Routes><Route path="/payment" element={<Payment />} /></Routes>
        </FlightBookingProvider>
      </MemoryRouter>,
    );

    await user.click(await screen.findByRole('button', { name: /net banking/i }));
    await user.click(screen.getByRole('button', { name: /proceed to pay/i }));
    expect(screen.getByRole('alert').textContent).toMatch(/choose a bank/i);
    await user.click(screen.getByRole('button', { name: /hdfc bank/i }));
    expect(screen.getByRole('button', { name: /hdfc bank/i }).getAttribute('aria-pressed')).toBe('true');
  });
});
