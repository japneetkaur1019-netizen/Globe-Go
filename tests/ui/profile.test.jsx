import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../../src/context/AppContext.jsx';
import { AuthProvider } from '../../src/context/AuthContext.jsx';
import { WishlistProvider } from '../../src/context/WishlistContext.jsx';
import Profile from '../../src/pages/profile/Profile.jsx';

const loggedInUser = {
  id: 'profile-test-user',
  name: 'Current Traveler',
  email: 'traveler@example.com',
  phone: '+1 555 123 4567',
  avatar: 'https://example.com/avatar.png',
  membershipTier: 'Gold Explorer',
  points: 1200,
  tierProgress: 42,
  memberSince: 'June 2025',
  passportNumber: '',
  nationality: 'India',
  homeAirport: 'DEL - Indira Gandhi Intl, Delhi',
  preferredAirline: 'Air India',
  dietaryPreference: 'Vegetarian',
  seatPreference: 'Window (Front)',
  bio: 'A traveler who loves new places.',
};

function renderProfile() {
  localStorage.setItem('globego_auth_user', JSON.stringify(loggedInUser));
  localStorage.setItem('savedTrips', JSON.stringify([
    { id: 'trip-1', destination: 'Kyoto', budget: 2500 },
    { id: 'trip-2', destination: 'Kyoto', budget: 3500 },
  ]));
  localStorage.setItem('wishlist', JSON.stringify([
    { id: 1, name: 'Kyoto' },
  ]));

  return render(
    <MemoryRouter>
      <AppProvider>
        <AuthProvider>
          <WishlistProvider>
            <Profile />
          </WishlistProvider>
        </AuthProvider>
      </AppProvider>
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('profile integration', () => {
  it('uses the logged-in user and live saved-trip and wishlist data', () => {
    localStorage.clear();
    renderProfile();

    expect(screen.getByRole('heading', { name: 'Current Traveler' })).not.toBeNull();
    expect(screen.getByRole('progressbar', { name: 'Profile completion' }).getAttribute('aria-valuenow')).toBe('90');
    expect(screen.getByText('Trips Saved & Planned').previousElementSibling.textContent).toBe('2');
    expect(screen.getByText('Wishlisted Destinations').previousElementSibling.textContent).toBe('1');
    expect(screen.getByText('Saved Trip Budget').previousElementSibling.textContent).toBe('₹6,000');
  });

  it('validates edits and reports a successful AuthContext update', async () => {
    localStorage.clear();
    const user = userEvent.setup();
    renderProfile();

    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));
    const email = screen.getByLabelText('Registered Email');
    await user.clear(email);
    await user.type(email, 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(screen.getByRole('alert').textContent).toMatch(/correct the highlighted fields/i);
    expect(screen.getByText('Enter a valid email address.')).not.toBeNull();

    await user.clear(email);
    await user.type(email, 'updated@example.com');
    const name = screen.getByLabelText('Full Legal Name');
    await user.clear(name);
    await user.type(name, 'Updated Traveler');
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByRole('heading', { name: 'Updated Traveler' })).not.toBeNull();
    expect(screen.getByRole('status').textContent).toContain('Traveler profile saved.');
    expect(JSON.parse(localStorage.getItem('globego_auth_user')).email).toBe('updated@example.com');
  });

  it('discards unsaved edits when the profile form is cancelled', async () => {
    localStorage.clear();
    const user = userEvent.setup();
    renderProfile();

    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));
    const name = screen.getByLabelText('Full Legal Name');
    await user.clear(name);
    await user.type(name, 'Unsaved Name');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));

    expect(screen.getByLabelText('Full Legal Name').value).toBe('Current Traveler');
  });

  it('exposes avatar choices as labeled buttons in an accessible dialog', async () => {
    localStorage.clear();
    const user = userEvent.setup();
    renderProfile();

    await user.click(screen.getByRole('button', { name: 'Change avatar photo' }));
    expect(screen.getByRole('dialog', { name: 'Choose Profile Photo' })).not.toBeNull();
    await user.click(screen.getByRole('button', { name: 'Choose avatar 1' }));

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('status').textContent).toContain('Profile photo updated.');
  });
});
