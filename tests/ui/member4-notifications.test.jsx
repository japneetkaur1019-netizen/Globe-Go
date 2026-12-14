import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from '../../src/context/AppContext.jsx';
import { AuthProvider } from '../../src/context/AuthContext.jsx';
import AppLayout from '../../src/layouts/AppLayout.jsx';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('navbar notification center', () => {
  function renderAppLayout() {
    return render(
      <MemoryRouter>
        <AppProvider>
          <AuthProvider>
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<div>Route content</div>} />
              </Route>
            </Routes>
          </AuthProvider>
        </AppProvider>
      </MemoryRouter>,
    );
  }

  it('keeps the notification center available through the shared app layout', () => {
    localStorage.clear();
    renderAppLayout();

    expect(screen.getByRole('button', { name: /notifications, 1 unread/i })).not.toBeNull();
    expect(screen.getByText('Route content')).not.toBeNull();
  });

  it('handles invalid notification timestamps without showing a broken relative date', async () => {
    localStorage.clear();
    localStorage.setItem('notifications', JSON.stringify([{
      id: 'invalid-time',
      title: 'Saved update',
      body: 'This update has an invalid timestamp.',
      time: 'not-a-date',
      read: false,
    }]));
    const user = userEvent.setup();
    renderAppLayout();

    await user.click(screen.getByRole('button', { name: /notifications, 1 unread/i }));

    expect(screen.getByText('Recently')).not.toBeNull();
  });

  it('keeps notifications unread until the user marks them read', async () => {
    localStorage.clear();
    const user = userEvent.setup();

    renderAppLayout();

    const trigger = screen.getByRole('button', { name: /notifications, 1 unread/i });
    await user.click(trigger);

    expect(screen.getByRole('heading', { name: 'Your travel inbox' })).not.toBeNull();
    expect(screen.getByRole('button', { name: /unread 1/i })).not.toBeNull();

    await user.click(screen.getByRole('button', { name: /mark all as read/i }));

    expect(screen.getByRole('button', { name: 'All notifications read' }).disabled).toBe(true);
  });

  it('marks a single notification as read and updates the unread count', async () => {
    localStorage.clear();
    const user = userEvent.setup();
    renderAppLayout();

    await user.click(screen.getByRole('button', { name: /notifications, 1 unread/i }));
    await user.click(screen.getByRole('button', { name: 'Mark Welcome to GlobeGo as read' }));

    expect(screen.getByRole('button', { name: 'Notifications' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'All notifications read' }).disabled).toBe(true);
  });

  it('supports searching and filtering notifications by unread status', async () => {
    localStorage.clear();
    const user = userEvent.setup();
    renderAppLayout();

    await user.click(screen.getByRole('button', { name: /notifications, 1 unread/i }));
    await user.type(screen.getByRole('textbox', { name: 'Search notifications' }), 'Tokyo');
    expect(screen.getByText('Member Price Unlocked')).not.toBeNull();

    await user.click(screen.getByRole('button', { name: /unread 1/i }));
    expect(screen.getByText('No matching updates')).not.toBeNull();
  });

  it('closes the notification and mobile navigation dropdowns on Escape or outside click', async () => {
    localStorage.clear();
    const user = userEvent.setup();
    renderAppLayout();

    const notificationTrigger = screen.getByRole('button', { name: /notifications, 1 unread/i });
    await user.click(notificationTrigger);
    expect(screen.getByRole('dialog', { name: 'Notification center' })).not.toBeNull();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Notification center' })).toBeNull();
    expect(document.activeElement).toBe(notificationTrigger);

    const menuButton = screen.getByRole('button', { name: 'Open menu' });
    await user.click(menuButton);
    expect(menuButton.getAttribute('aria-expanded')).toBe('true');
    await user.click(document.body);
    expect(screen.getByRole('button', { name: 'Open menu' }).getAttribute('aria-expanded')).toBe('false');

    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Open menu' }).getAttribute('aria-expanded')).toBe('false');
  });
});
