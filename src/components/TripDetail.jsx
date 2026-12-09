import { useState } from 'react';
import { Link } from 'react-router-dom';
import { money, totals, categoryTotals, categories } from '../lib/budget';
import ExpenseForm from './ExpenseForm';

export default function TripDetail({ trip, onUpdate, onEdit, onDelete }) {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const { spent, remaining, percent } = totals(trip);

  // Expenses matching the filter and search, newest first
  const list = trip.expenses
    .filter(e => (filter === 'All' || e.category === filter) && `${e.description} ${e.detail || ''}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date));

  function save(expense) {
    onUpdate({
      ...trip,
      expenses: editing
        ? trip.expenses.map(e => (e.id === expense.id ? expense : e))
        : [...trip.expenses, expense],
    });
    setEditing(null);
  }

  function remove(expense) {
    if (window.confirm(`Delete expense: ${expense.description}?`)) {
      onUpdate({ ...trip, expenses: trip.expenses.filter(e => e.id !== expense.id) });
      if (editing?.id === expense.id) setEditing(null);
    }
  }

  return (
    <div className="detail">
      <div className="detail-head">
        <div>
          <span className="eyebrow">{trip.destination}</span>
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
                    <td>{e.description}</td>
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
