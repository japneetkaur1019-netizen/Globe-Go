import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateCategoryBreakdown,
  calculateExpenseSummary,
  calculateSettlements,
  validateExpenseInput,
  validateMemberName,
} from '../src/utils/groupExpenseCalculations.js';

test('member names are trimmed and duplicate checks ignore case and extra spaces', () => {
  assert.equal(validateMemberName('  Sam   Lee ', ['Alex']), null);
  assert.match(validateMemberName('  alex  ', ['Alex']), /already in this group/i);
  assert.match(validateMemberName('   ', ['Alex']), /enter a member name/i);
  assert.match(validateMemberName('A'.repeat(51), []), /50 characters/i);
});

test('expense validation requires a group payer and a positive amount with at most two decimals', () => {
  assert.equal(validateExpenseInput({ person: 'Alex', amount: '12.50' }, ['Alex']), null);
  assert.match(validateExpenseInput({ person: '', amount: 12 }, ['Alex']), /valid group member/i);
  assert.match(validateExpenseInput({ person: 'Alex', amount: 0 }, ['Alex']), /greater than zero/i);
  assert.match(validateExpenseInput({ person: 'Alex', amount: 12.345 }, ['Alex']), /two decimal places/i);
});

test('expense summary calculates equal shares, balances and who owes whom', () => {
  const summary = calculateExpenseSummary(
    ['Alex', 'Priya', 'Rahul'],
    [
      { person: 'Alex', amount: 100 },
      { person: 'Priya', amount: 50 },
    ],
  );

  assert.equal(summary.totalExpenses, 150);
  assert.equal(summary.outstandingExpenses, 150);
  assert.equal(summary.avgExpense, 50);
  assert.deepEqual(
    summary.balances.map(({ member, paid, share, balance }) => ({ member, paid, share, balance })),
    [
      { member: 'Alex', paid: 100, share: 50, balance: 50 },
      { member: 'Priya', paid: 50, share: 50, balance: 0 },
      { member: 'Rahul', paid: 0, share: 50, balance: -50 },
    ],
  );
  assert.deepEqual(summary.settlements, [{ from: 'Rahul', to: 'Alex', amount: 50 }]);
});

test('equal shares distribute leftover cents and settled expenses no longer create debts', () => {
  const fractional = calculateExpenseSummary(
    ['Alex', 'Priya', 'Rahul'],
    [{ person: 'Alex', amount: 100 }],
  );
  assert.deepEqual(fractional.balances.map(({ share }) => share), [33.34, 33.33, 33.33]);
  assert.deepEqual(fractional.settlements, [
    { from: 'Priya', to: 'Alex', amount: 33.33 },
    { from: 'Rahul', to: 'Alex', amount: 33.33 },
  ]);

  const settled = calculateExpenseSummary(
    ['Alex', 'Priya', 'Rahul'],
    [
      { person: 'Alex', amount: 90, settled: true },
      { person: 'Priya', amount: 30, settled: false },
    ],
  );
  assert.equal(settled.totalExpenses, 120);
  assert.equal(settled.outstandingExpenses, 30);
  assert.deepEqual(settled.settlements, [
    { from: 'Alex', to: 'Priya', amount: 10 },
    { from: 'Rahul', to: 'Priya', amount: 10 },
  ]);
});

test('category breakdown retains spending history including settled expenses', () => {
  assert.deepEqual(
    calculateCategoryBreakdown([
      { category: 'Hotels & Stays', amount: 80, settled: true },
      { category: 'Food & Dining', amount: 20 },
      { category: 'Hotels & Stays', amount: 20 },
    ]),
    [['Hotels & Stays', 100], ['Food & Dining', 20]],
  );
});

test('settlement helper accepts balance values as well as calculated balances', () => {
  assert.deepEqual(
    calculateSettlements([
      { member: 'Alex', balance: 12.5 },
      { member: 'Priya', balance: -12.5 },
    ]),
    [{ from: 'Priya', to: 'Alex', amount: 12.5 }],
  );
});
