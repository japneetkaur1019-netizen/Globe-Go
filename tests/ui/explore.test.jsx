import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from '../../src/context/AppContext.jsx';
import { WishlistProvider } from '../../src/context/WishlistContext.jsx';
import SaveToast from '../../src/components/SaveToast.jsx';
import Explore from '../../src/pages/Explore/Explore.jsx';
import destinations from '../../src/data/destination.js';

function LocationProbe() {
  const location = useLocation();
  return (
    <div>
      <p>Route: {location.pathname}{location.search}</p>
      {location.state?.prefillDestination && (
        <p>Prefill: {location.state.prefillDestination}</p>
      )}
    </div>
  );
}

function renderExplore(initialEntry = '/explore') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AppProvider>
        <WishlistProvider>
          <Routes>
            <Route
              path="/explore"
              element={
                <>
                  <Explore />
                  <LocationProbe />
                </>
              }
            />
            <Route path="/flights" element={<LocationProbe />} />
          </Routes>
          <SaveToast />
        </WishlistProvider>
      </AppProvider>
    </MemoryRouter>,
  );
}

function getDestinationCardNames() {
  return screen
    .getAllByRole('heading', { level: 3 })
    .map((heading) => heading.textContent)
    .filter((text) => text !== 'Explore by travel interest');
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('Explore — Search and URL synchronization', () => {
  it('filters destinations by city and country, shows empty state, and restores on Clear', async () => {
    const user = userEvent.setup();
    renderExplore();

    const searchInput = screen.getByLabelText('Search destinations or countries');
    expect(screen.getByText(`${destinations.length} places available`)).not.toBeNull();

    await user.type(searchInput, 'Tokyo');
    expect(getDestinationCardNames()).toEqual(['Tokyo']);
    expect(screen.getByText('Route: /explore?q=Tokyo')).not.toBeNull();

    await user.clear(searchInput);
    await user.type(searchInput, 'Japan');
    expect(getDestinationCardNames()).toEqual(['Tokyo', 'Kyoto']);

    await user.clear(searchInput);
    await user.type(searchInput, 'Atlantis');
    expect(screen.getByRole('heading', { name: 'No destinations found' })).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByText(`${destinations.length} places available`)).not.toBeNull();
    expect(screen.getByText('Route: /explore')).not.toBeNull();
  });

  it('initializes search input from URL query parameter ?q=', () => {
    renderExplore('/explore?q=Tokyo');

    const searchInput = screen.getByLabelText('Search destinations or countries');
    expect(searchInput.value).toBe('Tokyo');
    expect(getDestinationCardNames()).toEqual(['Tokyo']);
  });
});

describe('Explore — Category filtering and reset', () => {
  it('filters by category and restores all destinations on Reset Filters', async () => {
    const user = userEvent.setup();
    renderExplore();

    await user.click(screen.getByRole('button', { name: 'Beach' }));
    expect(getDestinationCardNames()).toEqual(['Maldives', 'Bali', 'Phuket', 'Uluwatu']);

    await user.click(screen.getByRole('button', { name: 'Romantic' }));
    expect(getDestinationCardNames()).toEqual(['Santorini', 'Paris', 'Prague']);

    await user.type(screen.getByLabelText('Search destinations or countries'), 'UnknownCity');
    expect(screen.getByRole('heading', { name: 'No destinations found' })).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'Reset Filters' }));
    expect(screen.getByText(`${destinations.length} places available`)).not.toBeNull();
  });
});

describe('Explore — Sorting', () => {
  it('sorts destinations by lowest price, highest price, and highest rating', async () => {
    const user = userEvent.setup();
    renderExplore();

    const sortSelect = screen.getByLabelText('Sort destinations');

    await user.selectOptions(sortSelect, 'price-low');
    const lowToHigh = getDestinationCardNames();
    expect(lowToHigh[0]).toBe('Phuket');
    expect(lowToHigh[lowToHigh.length - 1]).toBe('Reykjavik');

    await user.selectOptions(sortSelect, 'price-high');
    const highToLow = getDestinationCardNames();
    expect(highToLow[0]).toBe('Reykjavik');
    expect(highToLow[highToLow.length - 1]).toBe('Phuket');

    await user.selectOptions(sortSelect, 'rating');
    const byRating = getDestinationCardNames();
    expect(byRating.indexOf('Tokyo')).toBeLessThan(byRating.indexOf('New York'));
  });
});

describe('Explore — Wishlist and Flight navigation', () => {
  it('adds/removes a destination from wishlist, updates aria-label, and shows toast messages', async () => {
    const user = userEvent.setup();
    renderExplore();

    const addBtn = screen.getByRole('button', { name: 'Add Paris to wishlist' });
    await user.click(addBtn);

    expect(screen.getByRole('button', { name: 'Remove Paris from wishlist' })).not.toBeNull();
    expect(screen.getByRole('status').textContent).toContain('Saved to wishlist');
    expect(JSON.parse(localStorage.getItem('wishlist')).map((d) => d.name)).toContain('Paris');

    await user.click(screen.getByRole('button', { name: 'Remove Paris from wishlist' }));

    expect(screen.getByRole('button', { name: 'Add Paris to wishlist' })).not.toBeNull();
    expect(screen.getByRole('status').textContent).toContain('Removed from wishlist');
    expect(JSON.parse(localStorage.getItem('wishlist'))).toEqual([]);
  });

  it('navigates to /flights with prefillDestination in router state when Book Flights is clicked', async () => {
    const user = userEvent.setup();
    renderExplore();

    await user.type(screen.getByLabelText('Search destinations or countries'), 'Paris');
    await user.click(screen.getByRole('button', { name: /book flights/i }));

    expect(screen.getByText('Route: /flights')).not.toBeNull();
    expect(screen.getByText('Prefill: Paris')).not.toBeNull();
  });
});

describe('Explore — Wishlist counter and Clear All Filters', () => {
  it('updates the Wishlist counter immediately when destinations are added or removed', async () => {
    const user = userEvent.setup();
    renderExplore();

    expect(screen.getByText(/Wishlist:\s*0/)).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'Add Paris to wishlist' }));
    expect(screen.getByText(/Wishlist:\s*1/)).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'Remove Paris from wishlist' }));
    expect(screen.getByText(/Wishlist:\s*0/)).not.toBeNull();
  });

  it('shows Clear All Filters only when active and resets search, category, sort, and URL', async () => {
    const user = userEvent.setup();
    renderExplore();

    expect(screen.queryByRole('button', { name: 'Clear All Filters' })).toBeNull();

    const searchInput = screen.getByLabelText('Search destinations or countries');
    const sortSelect = screen.getByLabelText('Sort destinations');

    await user.type(searchInput, 'Tokyo');
    await user.click(screen.getByRole('button', { name: 'Adventure' }));
    await user.selectOptions(sortSelect, 'price-low');

    expect(screen.getByRole('button', { name: 'Clear All Filters' })).not.toBeNull();
    expect(screen.getByText('Route: /explore?q=Tokyo')).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'Clear All Filters' }));

    expect(screen.queryByRole('button', { name: 'Clear All Filters' })).toBeNull();
    expect(searchInput.value).toBe('');
    expect(sortSelect.value).toBe('rating');
    expect(screen.getByRole('button', { name: 'All' }).className).toContain('active');
    expect(screen.getByText('Route: /explore')).not.toBeNull();
    expect(screen.getByText(`${destinations.length} places available`)).not.toBeNull();
  });
});
