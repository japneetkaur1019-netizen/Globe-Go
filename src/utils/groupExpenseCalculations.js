const MAX_MEMBER_NAME_LENGTH = 50;

function toCents(amount) {
  const value = Number(amount);
  return Number.isFinite(value) && value > 0 ? Math.round(value * 100) : 0;
}

function fromCents(amount) {
  return amount / 100;
}

export function normalizeMemberName(name) {
  return typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : '';
}

export function validateMemberName(name, members = []) {
  const normalized = normalizeMemberName(name);
  if (!normalized) return 'Enter a member name.';
  if (normalized.length > MAX_MEMBER_NAME_LENGTH) {
    return `Member names must be ${MAX_MEMBER_NAME_LENGTH} characters or fewer.`;
  }
  const key = normalized.toLocaleLowerCase();
  if (members.some((member) => normalizeMemberName(member).toLocaleLowerCase() === key)) {
    return 'That member is already in this group.';
  }

  return null;
}

export function validateExpenseInput(expense, members = []) {
  if (!expense || !members.includes(expense.person)) {
    return 'Choose a valid group member who paid this expense.';
  }

  const amount = Number(expense.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return 'Enter an expense amount greater than zero.';
  }
  if (Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-8) {
    return 'Enter an amount with no more than two decimal places.';
  }

  return null;
}

export function calculateExpenseSummary(members = [], expenses = []) {
  const validMembers = Array.isArray(members) ? members : [];
  const validExpenses = Array.isArray(expenses) ? expenses : [];
  const openExpenses = validExpenses.filter((expense) => !expense.settled);
  const totalCents = validExpenses.reduce((total, expense) => total + toCents(expense.amount), 0);
  const openCents = openExpenses.reduce((total, expense) => total + toCents(expense.amount), 0);

  const paidCentsByMember = new Map(validMembers.map((member) => [member, 0]));
  const openPaidCentsByMember = new Map(validMembers.map((member) => [member, 0]));

  validExpenses.forEach((expense) => {
    const cents = toCents(expense.amount);
    if (paidCentsByMember.has(expense.person)) {
      paidCentsByMember.set(expense.person, paidCentsByMember.get(expense.person) + cents);
    }
    if (!expense.settled && openPaidCentsByMember.has(expense.person)) {
      openPaidCentsByMember.set(expense.person, openPaidCentsByMember.get(expense.person) + cents);
    }
  });

  const shareBaseCents = validMembers.length > 0 ? Math.floor(openCents / validMembers.length) : 0;
  const shareRemainderCents = validMembers.length > 0 ? openCents % validMembers.length : 0;
  const balances = validMembers.map((member, index) => {
    const shareCents = shareBaseCents + (index < shareRemainderCents ? 1 : 0);
    const openPaidCents = openPaidCentsByMember.get(member) || 0;
    const balanceCents = openPaidCents - shareCents;

    return {
      member,
      paid: fromCents(paidCentsByMember.get(member) || 0),
      openPaid: fromCents(openPaidCents),
      share: fromCents(shareCents),
      balance: fromCents(balanceCents),
      balanceCents,
    };
  });

  return {
    totalExpenses: fromCents(totalCents),
    outstandingExpenses: fromCents(openCents),
    avgExpense: validMembers.length > 0 ? fromCents(openCents) / validMembers.length : 0,
    balances,
    settlements: calculateSettlements(balances),
  };
}

export function calculateSettlements(balances = []) {
  const toBalanceCents = (entry) => Number.isInteger(entry.balanceCents)
    ? entry.balanceCents
    : Math.round(Number(entry.balance) * 100);
  const normalizedBalances = balances.map((entry) => ({
    member: entry.member,
    cents: toBalanceCents(entry),
  }));
  const debtors = normalizedBalances
    .filter((entry) => entry.cents < 0)
    .map((entry) => ({ member: entry.member, cents: Math.abs(entry.cents) }));
  const creditors = normalizedBalances
    .filter((entry) => entry.cents > 0)
    .map((entry) => ({ member: entry.member, cents: entry.cents }));
  const settlements = [];

  debtors.forEach((debtor) => {
    creditors.forEach((creditor) => {
      if (debtor.cents === 0 || creditor.cents === 0) return;

      const cents = Math.min(debtor.cents, creditor.cents);
      settlements.push({
        from: debtor.member,
        to: creditor.member,
        amount: fromCents(cents),
      });
      debtor.cents -= cents;
      creditor.cents -= cents;
    });
  });

  return settlements;
}

export function calculateCategoryBreakdown(expenses = []) {
  const categoryTotals = new Map();
  expenses.forEach((expense) => {
    const category = expense.category || 'General';
    categoryTotals.set(category, (categoryTotals.get(category) || 0) + toCents(expense.amount));
  });

  return [...categoryTotals.entries()]
    .map(([category, cents]) => [category, fromCents(cents)])
    .sort((a, b) => b[1] - a[1]);
}
