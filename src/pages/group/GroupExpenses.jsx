/**
 * GroupExpenses.jsx  —  Route: /group/expenses
 *
 * Expense tracking, split calculations, and debt settlement.
 *
 * React Router usage:
 *  - useSearchParams: reads and sets query params (?category=..., ?member=..., ?q=...)
 *  - Link: contextual navigation to /group/budget, /group/overview
 *  - useNavigate: jump to other trip sections
 */

import { useState, useMemo } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  DollarSign,
  Receipt,
  Plus,
  Trash2,
  Check,
  CheckCircle,
  BadgeCheck,
  Tag,
  ArrowRight,
  X,
  Search,
  Zap,
} from "lucide-react";
import { useGroupTrip } from "../../context/GroupTripContext";
import { validateExpenseInput } from "../../utils/groupExpenseCalculations.js";

const EXPENSE_CATEGORIES = [
  "General",
  "Hotels & Stays",
  "Flights & Travel",
  "Food & Dining",
  "Activities & Tours",
  "Local Transport",
];

const CAT_COLORS = {
  "General":            "#6366f1",
  "Hotels & Stays":     "#0ea5e9",
  "Flights & Travel":   "#8b5cf6",
  "Food & Dining":      "#f97316",
  "Activities & Tours": "#10b981",
  "Local Transport":    "#f59e0b",
};

function Avatar({ name, size = 36 }) {
  const initials = name ? name.slice(0, 2).toUpperCase() : "??";
  const hue = name ? (name.charCodeAt(0) * 37 + name.charCodeAt(1 % name.length) * 13) % 360 : 200;
  return (
    <div
      className="gp-avatar"
      style={{
        width: size,
        height: size,
        background: `hsl(${hue},60%,88%)`,
        color: `hsl(${hue},50%,32%)`,
        fontSize: size * 0.35,
        fontWeight: 700,
        borderRadius: "50%",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {initials}
    </div>
  );
}

export default function GroupExpenses() {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategoryFilter = searchParams.get("category") || "";
  const activeMemberFilter   = searchParams.get("member") || "";
  const activeQueryFilter    = searchParams.get("q") || "";

  const {
    members,
    expenses,
    addExpense,
    removeExpense,
    toggleSettled,
    totalExpenses,
    outstandingExpenses,
    balances,
    settlements,
  } = useGroupTrip();

  /* Local form state */
  const [expensePerson, setExpensePerson]     = useState("");
  const [expenseTitle, setExpenseTitle]       = useState("");
  const [expenseCategory, setExpenseCategory] = useState("General");
  const [expenseAmount, setExpenseAmount]     = useState("");
  const [expenseError, setExpenseError] = useState("");
  const [expenseErrorField, setExpenseErrorField] = useState("");
  const [expenseSuccess, setExpenseSuccess] = useState("");
  const [settlementToConfirm, setSettlementToConfirm] = useState(null);

  /* Filter helpers that modify URL query params */
  function setCategoryFilter(cat) {
    const next = new URLSearchParams(searchParams);
    if (cat) next.set("category", cat);
    else next.delete("category");
    setSearchParams(next);
  }

  function setMemberFilter(m) {
    const next = new URLSearchParams(searchParams);
    if (m) next.set("member", m);
    else next.delete("member");
    setSearchParams(next);
  }

  function setQueryFilter(query) {
    const next = new URLSearchParams(searchParams);
    if (query) next.set("q", query);
    else next.delete("q");
    setSearchParams(next, { replace: true });
  }

  function clearAllFilters() {
    setSearchParams({});
  }

  /* Filtered expenses based on React Router query parameters */
  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      if (activeCategoryFilter && e.category !== activeCategoryFilter) return false;
      if (activeMemberFilter && e.person !== activeMemberFilter) return false;
      if (activeQueryFilter && !e.title.toLowerCase().includes(activeQueryFilter.toLowerCase())) return false;
      return true;
    });
  }, [expenses, activeCategoryFilter, activeMemberFilter, activeQueryFilter]);

  const filteredTotal = useMemo(() => {
    return filteredExpenses.reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0);
  }, [filteredExpenses]);

  /* Form handler */
  function handleAddExpense(e) {
    e.preventDefault();
    const newExpense = {
      id: Date.now(),
      person: expensePerson,
      title: expenseTitle.trim() || `${expenseCategory} Expense`,
      category: expenseCategory,
      amount: Number(expenseAmount),
      settled: false,
    };
    const error = validateExpenseInput(newExpense, members);
    if (error) {
      setExpenseError(error);
      setExpenseSuccess("");
      setExpenseErrorField(!members.includes(expensePerson) ? "person" : "amount");
      return;
    }

    addExpense(newExpense);
    setExpenseError("");
    setExpenseErrorField("");
    setExpenseSuccess(`${newExpense.title} was added to the expense log.`);

    setExpenseTitle("");
    setExpenseAmount("");
  }

  const hasActiveFilters = Boolean(activeCategoryFilter || activeMemberFilter || activeQueryFilter);

  return (
    <div className="gp-tab-content">
      {/* ── Add Expense Card ─────────────────────────────── */}
      <div className="gp-card">
        <div className="gp-card-header">
          <div>
            <h2>
              <DollarSign size={18} /> Add New Expense
            </h2>
            <p>Record who paid and what it was for.</p>
          </div>
          <Link to="/group/budget" className="gp-btn gp-btn-ghost gp-btn-sm">
            <Zap size={14} /> Check Budget Impact
          </Link>
        </div>

        {members.length > 0 ? (
          <form onSubmit={handleAddExpense} className="gp-expense-input-grid" noValidate>
            <div className="gp-form-field">
              <label htmlFor="expense-person">Paid by</label>
              <select
                id="expense-person"
                value={expensePerson}
                aria-label="Paid by"
                aria-invalid={expenseErrorField === "person"}
                aria-describedby={expenseErrorField === "person" ? "expense-form-error" : undefined}
                onChange={(e) => {
                  setExpensePerson(e.target.value);
                  setExpenseError("");
                  setExpenseErrorField("");
                  setExpenseSuccess("");
                }}
                required
              >
                <option value="">Select payer</option>
                {members.map((m, i) => (
                  <option key={i} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="gp-form-field">
              <label htmlFor="expense-title">Description</label>
              <input
                id="expense-title"
                type="text"
                placeholder="e.g. Resort Booking, Dinner at Fisherman's Cove…"
                maxLength={100}
                value={expenseTitle}
                onChange={(e) => {
                  setExpenseTitle(e.target.value);
                  setExpenseSuccess("");
                }}
              />
            </div>

            <div className="gp-form-field">
              <label htmlFor="expense-category">Category</label>
              <select
                id="expense-category"
                value={expenseCategory}
                onChange={(e) => {
                  setExpenseCategory(e.target.value);
                  setExpenseSuccess("");
                }}
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="gp-form-field">
              <label htmlFor="expense-amount">Amount (₹)</label>
              <input
                id="expense-amount"
                type="number"
                placeholder="₹ Amount"
                value={expenseAmount}
                min="0.01"
                step="0.01"
                aria-invalid={expenseErrorField === "amount"}
                aria-describedby={expenseErrorField === "amount" ? "expense-form-error" : undefined}
                onChange={(e) => {
                  setExpenseAmount(e.target.value);
                  setExpenseError("");
                  setExpenseErrorField("");
                  setExpenseSuccess("");
                }}
                required
              />
            </div>

            <div className="gp-form-field gp-add-btn-col">
              <label>&nbsp;</label>
              <button type="submit" className="gp-btn gp-btn-primary gp-btn-block">
                <Plus size={15} /> Add Expense
              </button>
            </div>
            {expenseError && (
              <p className="gp-form-error gp-expense-form-error" id="expense-form-error" role="alert">
                {expenseError}
              </p>
            )}
            {expenseSuccess && (
              <p className="gp-form-success gp-expense-form-error" role="status">
                {expenseSuccess}
              </p>
            )}
          </form>
        ) : (
          <div className="gp-empty-box">
            Add members first in the{" "}
            <Link to="/group/overview" style={{ color: "var(--primary)", fontWeight: 700 }}>
              Overview
            </Link>{" "}
            tab.
          </div>
        )}
      </div>

      {/* ── React Router URL Filter Bar ───────────────────── */}
      <div className="gp-card" style={{ padding: "18px 24px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center", justifyContent: "space-between" }}>
          {/* Search box */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: "1 1 240px", position: "relative" }}>
            <Search size={15} style={{ position: "absolute", left: "12px", color: "var(--text-muted)" }} />
            <input
              type="text"
              placeholder="Search expenses..."
              value={activeQueryFilter}
              aria-label="Search expenses"
              onChange={(e) => setQueryFilter(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 12px 8px 34px",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border)",
                background: "var(--bg-page)",
                color: "var(--text-dark)",
                fontSize: "13px",
              }}
            />
          </div>

          {/* Category Filter Pills */}
          <div role="group" aria-label="Filter expenses by category" style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
              Category:
            </span>
            <button
              type="button"
              className={`gp-voting-chip ${!activeCategoryFilter ? "active" : ""}`}
              onClick={() => setCategoryFilter("")}
              aria-pressed={!activeCategoryFilter}
              style={{ fontSize: "11px", padding: "4px 10px" }}
            >
              All
            </button>
            {EXPENSE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`gp-voting-chip ${activeCategoryFilter === cat ? "active" : ""}`}
                onClick={() => setCategoryFilter(activeCategoryFilter === cat ? "" : cat)}
                aria-pressed={activeCategoryFilter === cat}
                style={{ fontSize: "11px", padding: "4px 10px" }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Member Filter */}
          {members.length > 0 && (
            <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
              <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
                Payer:
              </span>
              <select
                value={activeMemberFilter}
                aria-label="Filter expenses by payer"
                onChange={(e) => setMemberFilter(e.target.value)}
                style={{
                  padding: "5px 10px",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border)",
                  background: "var(--bg-page)",
                  color: "var(--text-dark)",
                  fontSize: "12px",
                }}
              >
                <option value="">All Payers</option>
                {members.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          )}

          {hasActiveFilters && (
            <button
              type="button"
              className="gp-btn gp-btn-ghost gp-btn-sm"
              onClick={clearAllFilters}
              style={{ fontSize: "12px" }}
            >
              <X size={13} /> Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* ── Expense Log ──────────────────────────────────── */}
      <div className="gp-card">
        <div className="gp-card-header">
          <div>
            <h2>
              <Receipt size={18} /> Expense Log ({filteredExpenses.length} of {expenses.length})
            </h2>
            <p>
              {hasActiveFilters
                ? `Showing filtered results (${filteredExpenses.length} items) total: ₹${filteredTotal.toLocaleString("en-IN")}`
                : "All recorded shared expenses for this group."}
            </p>
          </div>
          <div className="gp-expense-total-pill">
            Total Logged: <strong>₹{totalExpenses.toLocaleString("en-IN")}</strong>
          </div>
        </div>

        {filteredExpenses.length === 0 ? (
          <div className="gp-empty-box">
            {hasActiveFilters ? (
              <div>
                No expenses match the current filter criteria.{" "}
                <button
                  type="button"
                  onClick={clearAllFilters}
                  style={{
                    color: "var(--primary)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontWeight: 700,
                  }}
                >
                  Clear filters
                </button>
              </div>
            ) : (
              "No expenses recorded yet. Use the form above to add your first expense."
            )}
          </div>
        ) : (
          <div className="gp-expense-list">
            {filteredExpenses.map((exp) => (
              <div
                key={exp.id}
                className={`gp-expense-row ${exp.settled ? "settled" : ""}`}
              >
                <div
                  className="gp-exp-cat-dot"
                  style={{ background: CAT_COLORS[exp.category] || "#6366f1" }}
                />
                <Avatar name={exp.person} size={36} />
                <div className="gp-exp-info">
                  <strong>{exp.title}</strong>
                  <span>
                    <Tag size={11} /> {exp.category} · Paid by <em>{exp.person}</em>
                  </span>
                </div>
                <strong
                  className={`gp-exp-amount ${exp.settled ? "gp-settled-text" : ""}`}
                >
                  ₹{exp.amount.toLocaleString("en-IN")}
                  {exp.settled && (
                    <span className="gp-settled-badge">
                      <BadgeCheck size={13} /> Settled
                    </span>
                  )}
                </strong>
                <div className="gp-exp-actions">
                  {settlementToConfirm === exp.id ? (
                    <div className="gp-settlement-confirm" role="group" aria-label={`Confirm ${exp.title} settlement`}>
                      <span>{exp.settled ? "Reopen this expense?" : "Confirm as settled?"}</span>
                      <button
                        type="button"
                        className="gp-btn gp-btn-primary gp-btn-sm"
                        onClick={() => {
                          toggleSettled(exp.id);
                          setSettlementToConfirm(null);
                        }}
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        className="gp-btn gp-btn-ghost gp-btn-sm"
                        onClick={() => setSettlementToConfirm(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className={`gp-icon-btn ${exp.settled ? "gp-icon-btn-green" : ""}`}
                      onClick={() => setSettlementToConfirm(exp.id)}
                      aria-label={exp.settled ? `Reopen ${exp.title} settlement` : `Mark ${exp.title} as settled`}
                      title={exp.settled ? "Reopen settlement" : "Settle expense"}
                    >
                      <Check size={14} />
                    </button>
                  )}
                  <button
                    type="button"
                    className="gp-icon-btn gp-icon-btn-danger"
                    onClick={() => removeExpense(exp.id)}
                    aria-label={`Delete ${exp.title}`}
                    title="Delete expense"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Per-member paid totals and open balances ──────── */}
      <div className="gp-card">
        <div className="gp-card-header">
          <div>
            <h2><Receipt size={18} /> Member Split Summary</h2>
            <p>
              ₹{outstandingExpenses.toLocaleString("en-IN", { maximumFractionDigits: 2 })} in open expenses
              split equally between {members.length} {members.length === 1 ? "member" : "members"}.
            </p>
          </div>
        </div>

        {balances.length === 0 ? (
          <div className="gp-empty-box">Add group members to calculate equal shares and balances.</div>
        ) : (
          <div className="gp-member-balance-grid">
            {balances.map(({ member, paid, share, balance }) => (
              <article className="gp-member-balance-card" key={member}>
                <h3>{member}</h3>
                <div><span>Paid total</span><strong>₹{paid.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong></div>
                <div><span>Open equal share</span><strong>₹{share.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong></div>
                <div className="gp-member-balance-result">
                  <span>{balance > 0 ? "To receive" : balance < 0 ? "Owes" : "Balance"}</span>
                  <strong className={balance > 0 ? "gp-positive" : balance < 0 ? "gp-negative" : ""}>
                    {balance === 0
                      ? "Settled up"
                      : `₹${Math.abs(balance).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`}
                  </strong>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* ── Smart Settlement Plan ─────────────────────────── */}
      <div className="gp-card">
        <div className="gp-card-header">
          <div>
            <h2>
              <CheckCircle size={18} /> Smart Debt Settlement Plan
            </h2>
            <p>
              Transfers are calculated from each member’s share of unsettled expenses.
            </p>
          </div>
          <Link to="/group/budget" className="gp-btn gp-btn-ghost gp-btn-sm">
            <Zap size={14} /> Review Budget Allocation
          </Link>
        </div>

        {settlements.length === 0 ? (
          <div className="gp-settled-box">
            <CheckCircle size={24} />
            <span>
              {expenses.length === 0
                ? "Add expenses to calculate who owes whom."
                : members.length === 0
                  ? "Add group members to calculate who owes whom."
                  : "All open balances are settled. Nobody owes anything."}
            </span>
          </div>
        ) : (
          <div className="gp-settlement-list">
            {settlements.map((s) => (
              <div className="gp-settlement-card" key={`${s.from}-${s.to}`}>
                <div className="gp-settle-from">
                  <Avatar name={s.from} size={44} />
                  <div>
                    <strong>{s.from}</strong>
                    <span>pays</span>
                  </div>
                </div>
                <div className="gp-settle-arrow">
                  <ArrowRight size={20} />
                  <span>₹{s.amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
                </div>
                <div className="gp-settle-to">
                  <Avatar name={s.to} size={44} />
                  <div>
                    <strong>{s.to}</strong>
                    <span>receives</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
