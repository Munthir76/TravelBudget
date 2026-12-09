import { useState } from 'react';
import { Link } from 'react-router-dom';
import { money, totals, categoryTotals, categories } from '../lib/budget';
import ExpenseForm from './ExpenseForm';

// shared:       true when the trip belongs to several friends
// currentEmail: the signed-in user's email (used for "added by" and disputes)
// onShare:      invites a friend by email (undefined in the public demo)
export default function TripDetail({ trip, onUpdate, onEdit, onDelete, shared = false, currentEmail = '', onShare }) {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [friendEmail, setFriendEmail] = useState('');
  const [shareMessage, setShareMessage] = useState(null);
  const [sharing, setSharing] = useState(false);
  const { spent, remaining, percent } = totals(trip);
  const isOwner = shared && trip.ownerEmail === currentEmail;

  // Expenses matching the filter and search, newest first
  const list = trip.expenses
    .filter(e => (filter === 'All' || e.category === filter) && `${e.description} ${e.detail || ''}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date));

  function save(expense) {
    // Keep the extra fields (who added it, dispute) that the form does not know about
    const saved = editing ? { ...editing, ...expense } : shared ? { ...expense, addedBy: currentEmail } : expense;
    onUpdate({
      ...trip,
      expenses: editing ? trip.expenses.map(e => (e.id === saved.id ? saved : e)) : [...trip.expenses, saved],
    });
    setEditing(null);
  }

  function remove(expense) {
    if (window.confirm(`Delete expense: ${expense.description}?`)) {
      onUpdate({ ...trip, expenses: trip.expenses.filter(e => e.id !== expense.id) });
      if (editing?.id === expense.id) setEditing(null);
    }
  }

  // Any member of a shared trip can object to an expense and give a reason
  function dispute(expense) {
    const reason = window.prompt(`Why do you object to "${expense.description}"?`);
    if (!reason || !reason.trim()) return;
    onUpdate({
      ...trip,
      expenses: trip.expenses.map(e =>
        e.id === expense.id ? { ...e, dispute: { by: currentEmail, reason: reason.trim().slice(0, 200) } } : e
      ),
    });
  }

  // Remove the objection once the members have agreed
  function resolve(expense) {
    onUpdate({
      ...trip,
      expenses: trip.expenses.map(e => {
        if (e.id !== expense.id) return e;
        const { dispute: removed, ...rest } = e;
        return rest;
      }),
    });
  }

  async function invite(e) {
    e.preventDefault();
    setShareMessage(null);
    setSharing(true);
    try {
      await onShare(friendEmail);
      setShareMessage({ ok: true, text: `Done. ${friendEmail.trim().toLowerCase()} can now see this trip.` });
      setFriendEmail('');
    } catch (error) {
      setShareMessage({ ok: false, text: error.message });
    } finally {
      setSharing(false);
    }
  }

  const disputed = trip.expenses.filter(e => e.dispute).length;

  return (
    <div className="detail">
      <div className="detail-head">
        <div>
          <span className="eyebrow">{trip.destination}{shared ? ' · SHARED TRIP' : ''}</span>
          <h2>{trip.name}</h2>
          <p className="muted">{trip.start} — {trip.end}</p>
        </div>
        <div className="actions">
          <button className="btn outline small" onClick={onEdit}>Edit trip</button>
          <button className="btn danger small" onClick={onDelete}>Delete trip</button>
        </div>
      </div>

      <div className="stats">
        <div className="panel stat">
          <span>Total budget</span>
          <strong>{money(trip.budget, trip.currency)}</strong>
        </div>
        <div className="panel stat">
          <span>Total spent</span>
          <strong>{money(spent, trip.currency)}</strong>
        </div>
        <div className="panel stat">
          <span>Remaining</span>
          <strong className={remaining < 0 ? 'negative' : 'positive'}>{money(remaining, trip.currency)}</strong>
        </div>
      </div>

      <section className="panel">
        <div className="split">
          <h3>Budget usage</h3>
          <strong>{percent}% used</strong>
        </div>
        <div
          className="progress"
          role="progressbar"
          aria-label="Budget usage"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(percent, 100)}
        >
          <span className={remaining < 0 ? 'over' : ''} style={{ width: `${Math.min(percent, 100)}%` }} />
        </div>
        {remaining < 0 ? (
          <p role="status" className="error">You are over budget by {money(-remaining, trip.currency)}.</p>
        ) : (
          <p className="muted">
            {remaining === 0 ? 'You have reached your budget limit.' : 'You are within your planned budget.'}
          </p>
        )}

        <h3>Spending by category</h3>
        {!spent ? (
          <p className="muted">Add an expense to see a breakdown.</p>
        ) : (
          categoryTotals(trip.expenses).map(c => (
            <div className="category" key={c.name}>
              <div className="split">
                <span>{c.name}</span>
                <strong>{money(c.total, trip.currency)}</strong>
              </div>
              <div className="progress mini" aria-hidden="true">
                <span style={{ width: `${c.total / spent * 100}%` }} />
              </div>
            </div>
          ))
        )}
      </section>

      {onShare && (
        <section className="panel">
          <h3>{shared ? 'Travelling together' : 'Share this trip'}</h3>
          {shared ? (
            <>
              <p className="muted">Everyone below sees this trip and can add expenses or dispute them.</p>
              <ul className="member-list">
                {trip.members.map(m => (
                  <li key={m}>{m}{m === trip.ownerEmail ? ' (owner)' : ''}{m === currentEmail ? ' (you)' : ''}</li>
                ))}
              </ul>
            </>
          ) : (
            <p className="muted">
              Invite friends by email. They sign in with that email and see this trip, add expenses and dispute them.
            </p>
          )}
          {(isOwner || !shared) && (
            <form className="share-form" onSubmit={invite}>
              <div>
                <label htmlFor="friend-email">Friend's email</label>
                <input
                  id="friend-email"
                  type="email"
                  required
                  placeholder="friend@example.com"
                  value={friendEmail}
                  onChange={e => setFriendEmail(e.target.value)}
                />
              </div>
              <button className="btn" disabled={sharing}>{sharing ? 'Sharing…' : shared ? 'Add friend' : 'Share trip'}</button>
            </form>
          )}
          {shareMessage && (
            <p role={shareMessage.ok ? 'status' : 'alert'} className={shareMessage.ok ? 'notice' : 'error'}>
              {shareMessage.text}
            </p>
          )}
        </section>
      )}

      <section className="panel">
        <div className="split wrap">
          <h3>{editing ? 'Edit expense' : 'Add an expense'}</h3>
          <Link to="/converter">Convert currency ↗</Link>
        </div>
        <p className="muted">Enter each expense in {trip.currency} after conversion if necessary.</p>
        <ExpenseForm
          key={editing?.id || 'new'}
          currency={trip.currency}
          expense={editing}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      </section>

      <section className="panel">
        <h3>Expense history</h3>
        {disputed > 0 && (
          <p role="status" className="error">
            {disputed} {disputed === 1 ? 'expense is' : 'expenses are'} disputed. Talk it over, then press Resolve.
          </p>
        )}
        <div className="form-grid filters">
          <div>
            <label htmlFor="search-expense">Search expenses</label>
            <input
              id="search-expense"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Escape' && setSearch('')}
              placeholder="Search description"
            />
          </div>
          <div>
            <label htmlFor="filter-category">Filter by category</label>
            <select id="filter-category" value={filter} onChange={e => setFilter(e.target.value)}>
              {['All', ...categories].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {list.length ? (
          <div className="table-scroll">
            <table>
              <caption className="sr-only">Trip expense history</caption>
              <thead>
                <tr>
                  <th scope="col">Description</th>
                  <th scope="col">Category</th>
                  <th scope="col">Date</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map(e => (
                  <tr key={e.id}>
                    <td>
                      {e.description}
                      {shared && e.addedBy && <small className="expense-meta">Added by {e.addedBy}</small>}
                      {e.dispute && (
                        <div className="dispute" role="status">
                          ⚠ Disputed by {e.dispute.by}: {e.dispute.reason}
                        </div>
                      )}
                    </td>
                    <td>{e.category}{e.detail ? ` — ${e.detail}` : ''}</td>
                    <td>{e.date}</td>
                    <td>{money(e.amount, trip.currency)}</td>
                    <td>
                      <div className="actions">
                        <button className="text-button" aria-label={`Edit ${e.description}`} onClick={() => setEditing(e)}>
                          Edit
                        </button>
                        <button
                          className="text-button negative"
                          aria-label={`Delete ${e.description}`}
                          onClick={() => remove(e)}
                        >
                          Delete
                        </button>
                        {shared && (e.dispute ? (
                          <button className="text-button" aria-label={`Resolve dispute on ${e.description}`} onClick={() => resolve(e)}>
                            Resolve
                          </button>
                        ) : (
                          <button className="text-button negative" aria-label={`Dispute ${e.description}`} onClick={() => dispute(e)}>
                            Dispute
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">No matching expenses.</p>
        )}
      </section>
    </div>
  );
}
