import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { GroupTripProvider } from '../../src/context/GroupTripContext.jsx';
import GroupExpenses from '../../src/pages/group/GroupExpenses.jsx';
import GroupOverview from '../../src/pages/group/GroupOverview.jsx';

function renderGroupPage(page) {
  return render(
    <MemoryRouter>
      <GroupTripProvider>{page}</GroupTripProvider>
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('group trip validation and settlement flow', () => {
  it('rejects duplicate member names without adding a second member', async () => {
    localStorage.clear();
    const user = userEvent.setup();
    renderGroupPage(<GroupOverview />);

    await user.type(screen.getByRole('textbox', { name: 'New group member name' }), '  alex  ');
    await user.click(screen.getByRole('button', { name: /^add$/i }));

    expect(screen.getByRole('alert').textContent).toMatch(/already in this group/i);
    expect(screen.getAllByText('Alex')).toHaveLength(1);
  });

  it('rejects zero-value expenses with a visible validation message', async () => {
    localStorage.clear();
    const user = userEvent.setup();
    renderGroupPage(<GroupExpenses />);

    await user.selectOptions(screen.getByLabelText('Paid by'), 'Alex');
    await user.type(screen.getByLabelText('Amount (₹)'), '0');
    await user.click(screen.getByRole('button', { name: /add expense/i }));

    expect(screen.getByRole('alert').textContent).toMatch(/greater than zero/i);
    expect(screen.getByLabelText('Amount (₹)').getAttribute('aria-invalid')).toBe('true');
  });

  it('shows confirmation after adding a valid expense', async () => {
    localStorage.clear();
    const user = userEvent.setup();
    renderGroupPage(<GroupExpenses />);

    await user.selectOptions(screen.getByLabelText('Paid by'), 'Alex');
    await user.type(screen.getByLabelText('Description'), 'Weekend dinner');
    await user.type(screen.getByLabelText('Amount (₹)'), '1250.50');
    await user.click(screen.getByRole('button', { name: /add expense/i }));

    expect(screen.getByRole('status').textContent).toBe('Weekend dinner was added to the expense log.');
    expect(screen.getByText('Weekend dinner')).not.toBeNull();
  });

  it('requires confirmation before settling an expense and updates the open split', async () => {
    localStorage.clear();
    const user = userEvent.setup();
    renderGroupPage(<GroupExpenses />);

    await user.click(screen.getByRole('button', { name: 'Mark Resort Stay as settled' }));
    expect(screen.getByText('Confirm as settled?')).not.toBeNull();
    expect(screen.getByText(/₹37,300 in open expenses/)).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(screen.getByText('Settled')).not.toBeNull();
    expect(screen.getByText(/₹19,300 in open expenses/)).not.toBeNull();
  });
});
