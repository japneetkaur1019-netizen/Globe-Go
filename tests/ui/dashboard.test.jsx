import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from '../../src/context/AppContext.jsx';
import { WishlistProvider, useWishlist } from '../../src/context/WishlistContext.jsx';
import Dashboard from '../../src/pages/Dashboard.jsx';

function LocationProbe() {
  const location = useLocation();
  return <p>Current route: {location.pathname}</p>;
}

function WishlistAdder() {
  const { addToWishlist } = useWishlist();
  return (
    <button
      type="button"
      onClick={() =>
        addToWishlist({
          id: 99,
          name: 'Kyoto',
          country: 'Japan',
          price: 62000,
        })
      }
    >
      Test Add Wishlist Stay
    </button>
  );
}

function renderDashboard({ showWishlistAdder = false } = {}) {
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <AppProvider>
        <WishlistProvider>
          {showWishlistAdder && <WishlistAdder />}
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/group/itinerary" element={<LocationProbe />} />
            <Route path="/explore" element={<LocationProbe />} />
            <Route path="/wishlist" element={<LocationProbe />} />
          </Routes>
        </WishlistProvider>
      </AppProvider>
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('Dashboard — Wishlist integration', () => {
  it('displays 0 and the empty state message when wishlist is empty', () => {
    renderDashboard();

    expect(screen.getByText('Wishlist Stays').previousElementSibling.textContent).toBe('0');
    expect(screen.getByText('0 places')).not.toBeNull();
    expect(screen.getByText('No wishlist stays saved yet')).not.toBeNull();
  });

  it('updates the displayed count when wishlist items are added and removed', async () => {
    const user = userEvent.setup();
    renderDashboard({ showWishlistAdder: true });

    expect(screen.getByText('Wishlist Stays').previousElementSibling.textContent).toBe('0');

    await user.click(screen.getByRole('button', { name: 'Test Add Wishlist Stay' }));

    expect(screen.getByText('Wishlist Stays').previousElementSibling.textContent).toBe('1');
    expect(screen.getByText('1 place')).not.toBeNull();
    expect(screen.getByText('Kyoto')).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'Remove Kyoto from wishlist' }));

    expect(screen.getByText('Wishlist Stays').previousElementSibling.textContent).toBe('0');
    expect(screen.getByText('No wishlist stays saved yet')).not.toBeNull();
  });
});

describe('Dashboard — Travel Bucket List', () => {
  it('loads default goals and allows adding a valid goal persisted to localStorage', async () => {
    const user = userEvent.setup();
    renderDashboard();

    expect(screen.getByText('1/4 Done')).not.toBeNull();
    expect(screen.getByText(/See the Northern Lights in Iceland/)).not.toBeNull();

    const input = screen.getByLabelText('New travel bucket list goal');
    await user.type(input, 'Visit Kyoto temples');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(screen.getByText(/Visit Kyoto temples/)).not.toBeNull();
    expect(screen.getByText('1/5 Done')).not.toBeNull();
    expect(input.value).toBe('');

    const saved = JSON.parse(localStorage.getItem('travel_bucket_list'));
    expect(saved.some((item) => item.text === 'Visit Kyoto temples')).toBe(true);
  });

  it('rejects empty and spaces-only submissions and focuses the input', async () => {
    const user = userEvent.setup();
    renderDashboard();

    const input = screen.getByLabelText('New travel bucket list goal');
    const addButton = screen.getByRole('button', { name: 'Add' });

    await user.click(addButton);
    expect(screen.getByRole('alert').textContent).toBe('Please enter a travel goal.');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(input);

    await user.type(input, '   ');
    await user.click(addButton);
    expect(screen.getByRole('alert').textContent).toBe('Please enter a travel goal.');
  });

  it('rejects goals shorter than 3 characters', async () => {
    const user = userEvent.setup();
    renderDashboard();

    const input = screen.getByLabelText('New travel bucket list goal');
    await user.type(input, 'ab');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(screen.getByRole('alert').textContent).toBe(
      'Travel goal must be at least 3 characters.',
    );
    expect(document.activeElement).toBe(input);
  });

  it('rejects duplicate goals case-insensitively', async () => {
    const user = userEvent.setup();
    renderDashboard();

    const input = screen.getByLabelText('New travel bucket list goal');
    await user.type(input, 'see the northern lights in iceland');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(screen.getByRole('alert').textContent).toBe(
      'This travel goal is already in your bucket list.',
    );
  });

  it('toggles completion state, updates Done count, deletes a goal, and persists to localStorage', async () => {
    const user = userEvent.setup();
    renderDashboard();

    const toggleBtn = screen.getByRole('button', {
      name: 'Mark as done: See the Northern Lights in Iceland',
    });
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');

    await user.click(toggleBtn);

    const updatedBtn = screen.getByRole('button', {
      name: 'Mark as not done: See the Northern Lights in Iceland',
    });
    expect(updatedBtn.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText('2/4 Done')).not.toBeNull();

    await user.click(
      screen.getByRole('button', {
        name: 'Delete goal: See the Northern Lights in Iceland',
      }),
    );

    expect(screen.queryByText(/See the Northern Lights in Iceland/)).toBeNull();
    expect(screen.getByText('1/3 Done')).not.toBeNull();

    const saved = JSON.parse(localStorage.getItem('travel_bucket_list'));
    expect(saved).toHaveLength(3);
    expect(saved.some((item) => item.text.includes('Northern Lights'))).toBe(false);
  });
});

describe('Dashboard — Navigation', () => {
  it('navigates from Plan a Trip to /group/itinerary when there are no upcoming trips', async () => {
    const user = userEvent.setup();
    renderDashboard();

    await user.click(screen.getByRole('link', { name: /plan a trip/i }));
    expect(screen.getByText('Current route: /group/itinerary')).not.toBeNull();
  });

  it('navigates from View Itinerary to /group/itinerary when an upcoming trip exists', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      'savedTrips',
      JSON.stringify([
        {
          id: 'trip-1',
          destination: 'Tokyo',
          duration: 5,
          budget: 85000,
          status: 'upcoming',
          savedAt: '2026-10-01T00:00:00.000Z',
        },
      ]),
    );
    renderDashboard();

    await user.click(screen.getByRole('link', { name: /view itinerary/i }));
    expect(screen.getByText('Current route: /group/itinerary')).not.toBeNull();
  });
});
