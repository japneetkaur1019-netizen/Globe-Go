import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { WishlistProvider } from '../../src/context/WishlistContext.jsx';
import Wishlist from '../../src/pages/wishlist/Wishlist.jsx';
import weatherReducer from '../../src/store/weatherSlice.js';

function stubWeatherSuccess() {
  vi.stubGlobal('fetch', vi.fn(async () => ({
    ok: true,
    json: async () => ({ current: { temperature_2m: 20, time: '2026-12-14T12:00' } }),
  })));
}

function renderWishlist(items, cardMeta = {}) {
  localStorage.setItem('wishlist', JSON.stringify(items));
  localStorage.setItem('wl_meta', JSON.stringify(cardMeta));
  const store = configureStore({ reducer: { weather: weatherReducer } });

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <WishlistProvider>
          <Wishlist />
        </WishlistProvider>
      </MemoryRouter>
    </Provider>,
  );
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe('wishlist filters, synchronization and weather', () => {
  it('filters saved destinations by priority and category with an empty state', async () => {
    stubWeatherSuccess();
    const user = userEvent.setup();
    renderWishlist(
      [
        { id: 1, name: 'Paris', country: 'France', category: 'Romantic', price: 100 },
        { id: 2, name: 'Dubai', country: 'UAE', category: 'Luxury', price: 200 },
      ],
      {
        1: { note: 'Spring trip', priority: 'dream' },
        2: { priority: 'planned' },
      },
    );

    await user.selectOptions(screen.getByLabelText('Priority'), 'dream');
    expect(screen.getByRole('heading', { name: 'Paris' })).not.toBeNull();
    expect(screen.queryByRole('heading', { name: 'Dubai' })).toBeNull();

    await user.selectOptions(screen.getByLabelText('Category'), 'Luxury');
    expect(screen.getByRole('heading', { name: 'No destinations match these filters' })).not.toBeNull();
    await user.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(screen.getByRole('heading', { name: 'Dubai' })).not.toBeNull();
  });

  it('synchronizes cross-tab item and metadata changes without losing notes or priorities', async () => {
    stubWeatherSuccess();
    const paris = { id: 1, name: 'Paris', country: 'France', category: 'Romantic', price: 100 };
    renderWishlist([paris], { 1: { note: 'Spring trip', priority: 'dream' } });

    const remoteItems = [
      paris,
      { id: 3, name: 'Tokyo', country: 'Japan', category: 'Culture', price: 300 },
    ];
    const remoteMeta = {
      1: { note: 'Revised spring plans', priority: 'planned' },
      3: { note: 'Book early', priority: 'dream' },
    };
    const itemsValue = JSON.stringify(remoteItems);
    const metaValue = JSON.stringify(remoteMeta);
    localStorage.setItem('wishlist', itemsValue);
    localStorage.setItem('wl_meta', metaValue);

    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'wishlist', newValue: itemsValue }));
      window.dispatchEvent(new StorageEvent('storage', { key: 'wl_meta', newValue: metaValue }));
    });

    expect(await screen.findByRole('heading', { name: 'Tokyo' })).not.toBeNull();
    expect(screen.getByText('Revised spring plans')).not.toBeNull();
    const parisCard = screen.getByRole('heading', { name: 'Paris' }).closest('article');
    expect(within(parisCard).getByRole('button', { name: /planned/i }).className).toContain('active');
  });

  it('shows loading and successful weather using the existing Open-Meteo service', async () => {
    let resolveFetch;
    vi.stubGlobal('fetch', vi.fn(() => new Promise((resolve) => { resolveFetch = resolve; })));
    renderWishlist([
      { id: 1, name: 'Paris', country: 'France', category: 'Romantic' },
    ]);

    expect(screen.getByText(/Loading weather/i)).not.toBeNull();
    await act(async () => {
      resolveFetch({
        ok: true,
        json: async () => ({ current: { temperature_2m: 21, time: '2026-12-14T12:00' } }),
      });
    });

    expect(await screen.findByText(/21°C now · Open-Meteo/i)).not.toBeNull();
  });

  it('shows a retry action after weather errors and does not request missing coordinates', async () => {
    const fetchMock = vi.fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ current: { temperature_2m: 18, time: '2026-12-14T12:00' } }),
      });
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    renderWishlist([
      { id: 1, name: 'Paris', country: 'France', category: 'Romantic', latitude: 48.8566, longitude: 2.3522 },
    ]);

    expect(await screen.findByRole('alert')).not.toBeNull();
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText(/18°C now · Open-Meteo/i)).not.toBeNull();

    cleanup();
    renderWishlist([{ id: 99, name: 'Unknown', country: 'Nowhere', category: 'Other' }]);
    expect(screen.getByText(/coordinates are missing/i)).not.toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('confirms quick-add and displays sharing errors without an unhandled rejection', async () => {
    stubWeatherSuccess();
    vi.stubGlobal('navigator', {
      share: vi.fn().mockRejectedValue(new Error('Share unavailable.')),
    });
    const user = userEvent.setup();
    renderWishlist([]);

    await user.type(screen.getByRole('textbox', { name: 'Search destinations' }), 'Paris');
    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect(await screen.findByText('Paris was added to your wishlist.')).not.toBeNull();

    const shareButtons = screen.getAllByRole('button', { name: 'Share' });
    await user.click(shareButtons[shareButtons.length - 1]);
    expect((await screen.findByRole('alert')).textContent).toContain('Share unavailable.');
  });
});
