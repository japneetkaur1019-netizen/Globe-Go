import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../../src/context/AppContext.jsx';
import { AuthProvider } from '../../src/context/AuthContext.jsx';
import Navbar from '../../src/components/Navbar.jsx';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('navbar notification center', () => {
  it('keeps notifications unread until the user marks them read', async () => {
    localStorage.clear();
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <AppProvider>
          <AuthProvider>
            <Navbar />
          </AuthProvider>
        </AppProvider>
      </MemoryRouter>,
    );

    const trigger = screen.getByRole('button', { name: /notifications, 1 unread/i });
    await user.click(trigger);

    expect(screen.getByRole('heading', { name: 'Your travel inbox' })).not.toBeNull();
    expect(screen.getByRole('button', { name: /unread 1/i })).not.toBeNull();

    await user.click(screen.getByRole('button', { name: /mark all as read/i }));

    expect(screen.getByRole('button', { name: 'All notifications read' }).disabled).toBe(true);
  });
});
